-- Per-customer saved addresses and wishlist. Access only through store-api, which derives the owner from the verified Firebase uid.
create table if not exists public.customer_addresses (
  id uuid primary key default gen_random_uuid(),
  firebase_uid text not null,
  label text not null default '',
  full_name text not null default '',
  phone text not null default '',
  line1 text not null,
  line2 text not null default '',
  city text not null,
  state text not null,
  postal_code text not null,
  country text not null default 'India',
  is_default boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists customer_addresses_uid_idx on public.customer_addresses(firebase_uid, created_at desc);
alter table public.customer_addresses enable row level security;
grant all on public.customer_addresses to service_role;
create table if not exists public.wishlist_items (
  firebase_uid text not null,
  product_id uuid not null references public.products(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (firebase_uid, product_id)
);
alter table public.wishlist_items enable row level security;
grant all on public.wishlist_items to service_role;
