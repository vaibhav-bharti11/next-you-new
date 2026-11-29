-- Base tables the later CMS migrations alter. Safe to run on an empty project; every statement is idempotent.
create table if not exists public.admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade,
  role text not null default 'admin',
  created_at timestamptz not null default now()
);
create table if not exists public.admin_invites (
  email text primary key,
  role text not null default 'admin',
  claimed_by uuid references auth.users(id) on delete set null,
  claimed_at timestamptz,
  created_at timestamptz not null default now()
);
create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  subtitle text not null default '',
  description text not null default '',
  price_paise bigint not null default 0 check (price_paise >= 0),
  compare_at_paise bigint check (compare_at_paise is null or compare_at_paise >= 0),
  gst_bps integer not null default 1800 check (gst_bps between 0 and 10000),
  discount_bps integer not null default 0 check (discount_bps between 0 and 10000),
  stock integer not null default 0 check (stock >= 0),
  is_active boolean not null default false,
  images text[] not null default '{}',
  details jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
create table if not exists public.coupons (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  type text not null default 'percent' check (type in ('percent','fixed')),
  value bigint not null default 0 check (value >= 0),
  min_subtotal_paise bigint not null default 0,
  max_discount_paise bigint,
  usage_limit integer,
  used_count integer not null default 0,
  starts_at timestamptz,
  ends_at timestamptz,
  is_active boolean not null default false,
  created_at timestamptz not null default now()
);
create table if not exists public.shipping_rules (
  id uuid primary key default gen_random_uuid(),
  label text not null,
  prefixes text[] not null default '{}',
  fee_paise bigint not null default 0,
  free_above_paise bigint,
  estimated_days text not null default '',
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);
create table if not exists public.store_settings (id integer primary key check (id = 1), data jsonb not null default '{}'::jsonb);
insert into public.store_settings(id, data) values (1, '{"store_name":"NextYou","currency":"INR","checkout_enabled":false,"preview_mode":true}') on conflict (id) do nothing;
create table if not exists public.store_content (id integer primary key check (id = 1), data jsonb not null default '{"home":{},"pages":[],"faqs":[],"articles":[]}'::jsonb);
insert into public.store_content(id) values (1) on conflict (id) do nothing;
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  number text not null unique default ('NY-' || to_char(now(), 'YYMMDD') || '-' || upper(substr(gen_random_uuid()::text, 1, 6))),
  user_id uuid references auth.users(id) on delete set null,
  status text not null default 'pending' check (status in ('pending','confirmed','processing','shipped','delivered','cancelled')),
  payment_status text not null default 'unpaid',
  items jsonb not null default '[]'::jsonb,
  totals jsonb not null default '{}'::jsonb,
  customer jsonb not null default '{}'::jsonb,
  shipping_address jsonb,
  billing_address jsonb,
  gstin text,
  invoice_identity jsonb,
  tracking_token uuid not null default gen_random_uuid(),
  tracking_url text,
  created_at timestamptz not null default now()
);
create or replace function public.track_order(p_number text, p_token uuid)
returns jsonb language sql stable security definer set search_path = ''
as $$ select to_jsonb(o) - 'user_id' - 'internal_notes' - 'customer' - 'shipping_address' - 'billing_address' - 'gstin' - 'invoice_identity'
  from public.orders o where o.number = p_number and o.tracking_token = p_token $$;
revoke all on function public.track_order(text, uuid) from public;
grant execute on function public.track_order(text, uuid) to service_role;
create or replace function public.update_order_status(p_id uuid, p_status text, p_tracking text)
returns public.orders language plpgsql security definer set search_path = ''
as $$ declare o public.orders;
begin
  update public.orders set status = coalesce(p_status, status), tracking_url = coalesce(p_tracking, tracking_url) where id = p_id returning * into o;
  if o.id is null then raise exception 'Order not found'; end if;
  return o;
end $$;
revoke all on function public.update_order_status(uuid, text, text) from public;
grant execute on function public.update_order_status(uuid, text, text) to service_role;
create or replace function public.store_metrics()
returns jsonb language sql stable security definer set search_path = ''
as $$ select jsonb_build_object(
  'orders', (select count(*) from public.orders),
  'paid_orders', (select count(*) from public.orders where payment_status = 'paid'),
  'revenue_paise', (select coalesce(sum((totals->>'total_paise')::bigint), 0) from public.orders where payment_status = 'paid')) $$;
revoke all on function public.store_metrics() from public;
grant execute on function public.store_metrics() to service_role;
-- Live checkout needs a payment provider; until one is configured the API runs in preview mode and these refuse.
create or replace function public.quote_order(p_items jsonb, p_coupon text, p_pincode text, p_shipping text)
returns jsonb language plpgsql security definer set search_path = '' as $$ begin raise exception 'Payments are not configured'; end $$;
create or replace function public.place_order(p_payload jsonb, p_user_id uuid)
returns jsonb language plpgsql security definer set search_path = '' as $$ begin raise exception 'Payments are not configured'; end $$;
revoke all on function public.quote_order(jsonb,text,text,text) from public;
revoke all on function public.place_order(jsonb,uuid) from public;
grant execute on function public.quote_order(jsonb,text,text,text) to service_role;
grant execute on function public.place_order(jsonb,uuid) to service_role;
-- Invite claim: runs when a confirmed auth user matches an invite.
-- (function body is defined in the next migration; trigger attached here once it exists)
