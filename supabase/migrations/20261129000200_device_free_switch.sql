-- ════════════════════════════════════════════════════════════════════════════
-- One free device switch per student
--
-- When a student's account is full and they sign in on a new phone or laptop, the first time they
-- may sign one of their devices out at once (devices.free_switch marks the device that used it).
-- Every switch after that takes the usual three days.
-- devices.signed_out_at: the student signed out on this device. The app's phone is then free for
-- another account; the device stays on its own account's list (so signing out never skips the
-- three-day rule) and is theirs again when they sign back in on it.
--
-- Safe to run more than once. Rollback:
--   alter table public.devices drop column if exists free_switch, drop column if exists signed_out_at;
-- ════════════════════════════════════════════════════════════════════════════

alter table public.devices add column if not exists free_switch boolean not null default false;
alter table public.devices add column if not exists signed_out_at timestamptz;
create index if not exists devices_free_switch on public.devices (user_id) where free_switch;
