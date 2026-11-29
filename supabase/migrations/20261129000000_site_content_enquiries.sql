-- Enquiries from the public contact form, and scheduled sale fields on products.
create table if not exists public.enquiries (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 120),
  email text not null check (char_length(email) between 3 and 254),
  subject text not null default '' check (char_length(subject) <= 200),
  message text not null check (char_length(message) between 1 and 4000),
  status text not null default 'new' check (status in ('new','read','replied','closed')),
  note text not null default '' check (char_length(note) <= 4000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.enquiries enable row level security;
-- Public inserts go through the store-api function (service role). No anon policy on purpose.
drop policy if exists enquiries_staff_read on public.enquiries;
create policy enquiries_staff_read on public.enquiries for select to authenticated using (public.cms_has_role(array['owner','admin','support']));
drop policy if exists enquiries_staff_write on public.enquiries;
create policy enquiries_staff_write on public.enquiries for update to authenticated using (public.cms_has_role(array['owner','admin','support'])) with check (public.cms_has_role(array['owner','admin','support']));
create index if not exists enquiries_created_idx on public.enquiries (created_at desc);

alter table public.products add column if not exists sale_price_paise integer check (sale_price_paise is null or sale_price_paise >= 0);
alter table public.products add column if not exists sale_starts_at timestamptz;
alter table public.products add column if not exists sale_ends_at timestamptz;

-- Invite claim trigger and the product-media bucket (public read; writes limited by the storage policies above).
drop trigger if exists claim_admin_invitation on auth.users;
create trigger claim_admin_invitation after insert or update of email_confirmed_at on auth.users
for each row execute function public.claim_admin_invitation();
insert into storage.buckets (id, name, public) values ('product-media', 'product-media', true) on conflict (id) do nothing;

-- The store-api function connects as service_role; make sure it can reach every table and function in this schema.
grant usage on schema public to service_role;
grant all on all tables in schema public to service_role;
grant all on all sequences in schema public to service_role;
grant execute on all functions in schema public to service_role;
