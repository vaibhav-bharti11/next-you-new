-- Campaigns back the bar and banner the storefront renders, and the discount
-- preview the API applies. The table was referenced by the store API and the CMS
-- but no migration ever created it, so /campaigns degraded to an empty list and
-- creating one from the CMS failed.
create table if not exists public.campaigns (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 120),
  discount_type text not null default 'percent' check (discount_type in ('percent','fixed')),
  value bigint not null default 0 check (value >= 0),
  applies_to text not null default 'all' check (applies_to in ('all','selected')),
  product_ids uuid[] not null default '{}',
  starts_at timestamptz,
  ends_at timestamptz,
  is_active boolean not null default false,
  badge text not null default '',
  bar_text text not null default '',
  bar_link text not null default '',
  bar_bg text not null default '',
  bar_fg text not null default '',
  banner_title text not null default '',
  banner_text text not null default '',
  banner_image text not null default '',
  banner_link text not null default '',
  banner_button text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (ends_at is null or starts_at is null or ends_at > starts_at)
);

alter table public.campaigns enable row level security;

drop policy if exists campaigns_staff_read on public.campaigns;
create policy campaigns_staff_read on public.campaigns for select to authenticated using (public.cms_has_role(array['owner','admin','marketing']));
drop policy if exists campaigns_marketing_write on public.campaigns;
create policy campaigns_marketing_write on public.campaigns for all to authenticated using (public.cms_has_role(array['owner','admin','marketing'])) with check (public.cms_has_role(array['owner','admin','marketing']));

create index if not exists campaigns_active_idx on public.campaigns (is_active, starts_at, ends_at);

grant all on public.campaigns to service_role;
