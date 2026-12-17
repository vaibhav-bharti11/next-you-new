-- Automatic post-payment shipment: a claim column plus a one-fulfilment-per-order guard.
alter table public.orders add column if not exists shipment_state text;
alter table public.orders add column if not exists shipment_error text;
create unique index if not exists order_fulfillments_order_unique on public.order_fulfillments(order_id);
