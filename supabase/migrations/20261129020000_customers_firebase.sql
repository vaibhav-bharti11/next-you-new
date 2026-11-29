-- Customer identity comes from Firebase Auth. The store-api verifies the Firebase ID token and uses its uid; clients never supply an id.
create table if not exists public.customers (
  id uuid primary key default gen_random_uuid(),
  firebase_uid text not null unique,
  email text not null default '',
  name text not null default '',
  phone text not null default '',
  created_at timestamptz not null default now(),
  last_seen_at timestamptz not null default now()
);
alter table public.customers enable row level security;
alter table public.orders add column if not exists firebase_uid text;
create index if not exists orders_firebase_uid_idx on public.orders(firebase_uid, created_at desc);
grant all on public.customers to service_role;
