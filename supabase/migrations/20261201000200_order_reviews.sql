-- ════════════════════════════════════════════════════════════════════════════
-- Ratings and reviews, one per order (restaurants and shops)
--
-- order_reviews: one row per order. The student who bought rates a finished order (1–5 stars and
-- an optional comment, for 30 days after it arrives); the owner can reply (shown on their page)
-- and rate the customer privately (customer_stars, seen only by owners as a trust signal). Admins
-- can hide a review that breaks the rules. Server only, like the orders themselves.
--
-- Safe to run more than once. Rollback:
--   drop table if exists public.order_reviews;
-- ════════════════════════════════════════════════════════════════════════════

create table if not exists public.order_reviews (
  order_id       uuid primary key references public.mess_orders(id) on delete cascade,
  mess_slug      text not null references public.messes(slug) on delete cascade,
  user_id        uuid not null,
  stars          smallint not null default 0,
  comment        text not null default '',
  name           text not null default '',
  items          text not null default '',
  reviewed_at    timestamptz,
  reply          text not null default '',
  reply_at       timestamptz,
  hidden         boolean not null default false,
  customer_stars smallint not null default 0,
  customer_note  text not null default '',
  updated_at     timestamptz not null default now(),
  constraint order_reviews_stars check (stars between 0 and 5),
  constraint order_reviews_customer_stars check (customer_stars between 0 and 5),
  constraint order_reviews_comment check (char_length(comment) <= 500),
  constraint order_reviews_reply check (char_length(reply) <= 500),
  constraint order_reviews_customer_note check (char_length(customer_note) <= 200),
  constraint order_reviews_items check (char_length(items) <= 300 and char_length(name) <= 30)
);
create index if not exists order_reviews_place on public.order_reviews (mess_slug, reviewed_at desc) where stars > 0;
create index if not exists order_reviews_user on public.order_reviews (user_id) where customer_stars > 0;
alter table public.order_reviews enable row level security; -- server only
revoke all on public.order_reviews from anon, authenticated;
comment on table public.order_reviews is 'Students'' ratings of finished orders, owners'' replies, and owners'' private ratings of customers.';
