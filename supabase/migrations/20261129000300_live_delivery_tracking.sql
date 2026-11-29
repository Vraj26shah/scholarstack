-- ════════════════════════════════════════════════════════════════════════════
-- Live delivery tracking
--
-- order_rider_locations: where whoever is delivering an order is, while they share it from the
-- Partner app. One row per order, overwritten every few seconds. The student of that order sees
-- it on a map while the order is ready (on its way). The row is deleted as soon as the order
-- leaves "ready" (handed over, cancelled), when the order is deleted, and by the cron after 3 hours.
-- Server only: no access for anon or signed-in clients.
--
-- Safe to run more than once. Rollback:
--   drop trigger if exists mess_orders_clear_rider on public.mess_orders;
--   drop function if exists public.clear_rider_location();
--   drop table if exists public.order_rider_locations;
-- ════════════════════════════════════════════════════════════════════════════

create table if not exists public.order_rider_locations (
  order_id  uuid primary key references public.mess_orders(id) on delete cascade,
  lat       double precision not null check (lat between -90 and 90),
  lng       double precision not null check (lng between -180 and 180),
  accuracy  integer not null default 0 check (accuracy between 0 and 100000),
  at        timestamptz not null default now()
);
create index if not exists order_rider_locations_at on public.order_rider_locations (at);
alter table public.order_rider_locations enable row level security; -- server only
revoke all on public.order_rider_locations from anon, authenticated;
comment on table public.order_rider_locations is 'Live location of whoever is delivering an order, while shared; gone once the order is handed over.';

create or replace function public.clear_rider_location() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if new.status is distinct from 'ready' then
    delete from public.order_rider_locations where order_id = new.id;
  end if;
  return new;
end $$;

drop trigger if exists mess_orders_clear_rider on public.mess_orders;
create trigger mess_orders_clear_rider
  after update of status on public.mess_orders
  for each row when (old.status = 'ready' and new.status is distinct from 'ready')
  execute function public.clear_rider_location();

-- whatsapp_webhook_log: what became of each call from Meta to the WhatsApp webhook (handshake,
-- signature refused, verified, wrong number...). Only an outcome word and a time: no message
-- text, no phone numbers. Read by the admin to see whether Meta is reaching the site.
-- Rollback: drop table if exists public.whatsapp_webhook_log;
create table if not exists public.whatsapp_webhook_log (
  id       bigint generated always as identity primary key,
  at       timestamptz not null default now(),
  outcome  text not null check (char_length(outcome) <= 40)
);
create index if not exists whatsapp_webhook_log_at on public.whatsapp_webhook_log (at desc);
alter table public.whatsapp_webhook_log enable row level security; -- server only
revoke all on public.whatsapp_webhook_log from anon, authenticated;
comment on table public.whatsapp_webhook_log is 'Outcome of each WhatsApp webhook call (no text, no numbers), for the admin check.';
