-- Adds "social posts" (what the club has shared on Facebook and other platforms).
-- Run once in Supabase > SQL Editor, AFTER setup.sql. It does not change existing data.
-- It runs as one transaction: if anything fails, nothing is changed.
begin;

create table public.social_posts (
  id uuid primary key default gen_random_uuid(),
  platform text not null check (platform in ('Facebook','Instagram','TikTok','YouTube','Other')),
  caption text not null check (length(btrim(caption)) between 1 and 500),
  post_url text not null check (post_url ~ '^https://' and length(post_url) <= 500),
  posted_on date not null default ((now() at time zone 'Asia/Kathmandu')::date),
  image_path text,
  status text not null default 'draft' check (status in ('draft','published')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index social_posts_status_date on public.social_posts (status, posted_on desc);

create trigger touch before update on public.social_posts for each row execute function private.touch_updated_at();
alter table public.social_posts enable row level security;
revoke all on public.social_posts from anon, authenticated;
grant select on public.social_posts to anon;
grant select, insert, update, delete on public.social_posts to authenticated;

create policy "public read" on public.social_posts for select to anon, authenticated using (status = 'published');
create policy "admins manage" on public.social_posts for all to authenticated
  using ((select private.is_admin())) with check ((select private.is_admin()));

commit;
