-- ════════════════════════════════════════════════════════════════════════════
-- Campus shops: printing & xerox, snacks, stationery, general stores
--
-- A third kind of place next to hostel messes and restaurants. Shops take orders through the same
-- orders, chat, handover codes, fees and Partner app as restaurants, but have no weekly menu.
--   messes.kind        'shop' is allowed
--   messes.shop_type   what a shop sells: printing | snacks | stationery | general ('' = not a shop)
--   messes.opens/closes  opening hours, campus time ('' = not said)
--   messes.print_rates   a printing shop's prices per side, double-sided and binding (whole rupees)
-- Print files students send live in R2 under print-files/<slug>/ (never public) and are deleted
-- a week after the order. A new launch switch, 'shops', starts as coming soon.
--
-- Safe to run more than once. Rollback:
--   delete from public.messes where kind = 'shop';
--   alter table public.messes drop constraint if exists messes_kind;
--   alter table public.messes add constraint messes_kind check (kind in ('hostel', 'restaurant'));
--   alter table public.messes drop column if exists shop_type, drop column if exists opens,
--     drop column if exists closes, drop column if exists print_rates;
--   delete from public.features where key = 'shops';
-- ════════════════════════════════════════════════════════════════════════════

alter table public.messes drop constraint if exists messes_kind;
alter table public.messes add constraint messes_kind check (kind in ('hostel', 'restaurant', 'shop'));

alter table public.messes add column if not exists shop_type   text  not null default '';
alter table public.messes add column if not exists opens       text  not null default '';
alter table public.messes add column if not exists closes      text  not null default '';
alter table public.messes add column if not exists print_rates jsonb not null default '{"bw":2,"colour":10,"bwDouble":0,"binding":0}'::jsonb;

alter table public.messes drop constraint if exists messes_shop_type;
alter table public.messes add constraint messes_shop_type
  check (shop_type in ('', 'printing', 'snacks', 'stationery', 'general'));
alter table public.messes drop constraint if exists messes_hours;
alter table public.messes add constraint messes_hours
  check ((opens = '' or opens ~ '^([01][0-9]|2[0-3]):[0-5][0-9]$') and (closes = '' or closes ~ '^([01][0-9]|2[0-3]):[0-5][0-9]$'));
alter table public.messes drop constraint if exists messes_print_rates;
alter table public.messes add constraint messes_print_rates
  check (jsonb_typeof(print_rates) = 'object' and pg_column_size(print_rates) < 2000);

insert into public.features (key, title, blurb, status, sort)
select 'shops',
       'Campus shops',
       'Printing, snacks and stationery near campus: send your print file or order, then collect it.',
       'soon',
       coalesce((select max(sort) from public.features), 0) + 1
on conflict (key) do nothing;
