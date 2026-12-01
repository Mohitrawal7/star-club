-- Adds a position and an optional photo to working committee members.
-- Run once in Supabase > SQL Editor, AFTER setup.sql. Safe to run again.
-- It only adds two empty columns: existing names, order and publish status are not changed.
-- Row Level Security and access grants for the table already cover the new columns.
begin;

alter table public.committee_members
  add column if not exists position_title text,
  add column if not exists photo_path text;

alter table public.committee_members drop constraint if exists committee_position_length;
alter table public.committee_members
  add constraint committee_position_length
  check (position_title is null or length(btrim(position_title)) between 1 and 80);

-- Ask Supabase to notice the new columns straight away.
notify pgrst, 'reload schema';

commit;
