-- ════════════════════════════════════════════════════════════════════════════
-- Two-way handover codes: the restaurant has a code too
--
-- Each open order now has two 4-digit codes, both made from mess_orders.handover_secret on the
-- server: the student's (shown only to the student) and the restaurant's (shown only to the
-- restaurant). At the counter either side types the other's code, and that completes the order:
--   handover_how 'code'       = the restaurant typed the student's code
--   handover_how 'restaurant' = the student typed the restaurant's code ("I got it" with proof)
-- Tiffin meals work the same way, one pair of codes per meal (tiffin_marks.how 'restaurant').
-- student_tries / student_tries_on: the student's wrong restaurant codes per campus day, kept apart
-- from the restaurant's tries so neither side can use up the other's.
--
-- Safe to run more than once. Rollback:
--   alter table public.mess_orders drop column if exists student_tries,
--     drop column if exists student_tries_on;
--   (and re-create mess_orders_handover without 'restaurant')
-- ════════════════════════════════════════════════════════════════════════════

alter table public.mess_orders add column if not exists student_tries int not null default 0;
alter table public.mess_orders add column if not exists student_tries_on text not null default '';
alter table public.mess_orders drop constraint if exists mess_orders_handover;
alter table public.mess_orders add constraint mess_orders_handover check (
  handover_how in ('', 'code', 'student', 'owner', 'restaurant')
  and dispute in ('', 'not_received', 'no_show')
  and dispute_state in ('', 'open', 'student', 'owner', 'settled')
  and char_length(dispute_note) <= 300
  and char_length(handover_secret) <= 64
  and handover_tries between 0 and 1000
  and student_tries between 0 and 1000
);

alter table public.tiffin_marks drop constraint if exists tiffin_marks_handover;
alter table public.tiffin_marks add constraint tiffin_marks_handover check (
  how in ('', 'code', 'student', 'owner', 'restaurant')
  and confirm in ('', 'yes', 'no')
  and decided in ('', 'student', 'owner')
);
