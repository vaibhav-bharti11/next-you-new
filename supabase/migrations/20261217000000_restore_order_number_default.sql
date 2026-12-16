-- Production orders were created without the order number default expected by
-- the base schema. Restore it so checkout inserts can omit the generated number.
alter table public.orders
  alter column number set default (
    'NY-' || to_char(now(), 'YYMMDD') || '-' || upper(substr(gen_random_uuid()::text, 1, 6))
  );

-- The live checkout table also requires these idempotency fields, but the old
-- function did not provide them. Defaults keep each pending order insertable.
alter table public.orders
  add column if not exists idempotency_key text not null default gen_random_uuid()::text,
  add column if not exists request_hash text not null default '';
alter table public.orders
  alter column idempotency_key set default gen_random_uuid()::text,
  alter column request_hash set default '';
create unique index if not exists orders_idempotency_key_key
  on public.orders(idempotency_key);

-- Existing production validation included `pending`, while the checkout
-- function stores `unpaid` until signature verification succeeds.
alter table public.orders drop constraint if exists orders_payment_status_check;
alter table public.orders add constraint orders_payment_status_check
  check (payment_status in ('pending', 'unpaid', 'paid', 'refunded'));
