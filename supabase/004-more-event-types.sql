-- Allows more types of event: Volunteer work, Festivals, Picnics & outings.
-- Run once in Supabase > SQL Editor, after setup.sql. Safe to run again.
-- It does not change any existing event. It runs as one transaction.
begin;

alter table public.events drop constraint if exists events_category_check;
alter table public.events add constraint events_category_check
  check (category in ('Sports','Creative','Volunteer work','Festivals','Picnics & outings'));

commit;
