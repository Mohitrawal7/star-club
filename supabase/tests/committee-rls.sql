-- LOCAL TESTING ONLY. Run after local-stubs.sql, setup.sql, then this file from the repository root.
\set ON_ERROR_STOP on
insert into auth.users values ('11111111-1111-1111-1111-111111111111','a@test.local'),('22222222-2222-2222-2222-222222222222','b@test.local');
insert into public.admins (user_id) values ('11111111-1111-1111-1111-111111111111');
-- Records that exist BEFORE the migration.
insert into public.committee_members (name, sort_order, status) values ('TEST Old Published', 1, 'published'), ('TEST Old Draft', 2, 'draft');
create table before_migration as select * from public.committee_members;
\i supabase/003-committee-positions-photos.sql
\i supabase/003-committee-positions-photos.sql

create function public.expect_blocked(q text, label text) returns void language plpgsql as $$
declare n bigint; begin
  begin execute q; get diagnostics n = row_count;
  exception when insufficient_privilege or check_violation then raise notice 'PASS blocked: %', label; return; end;
  if n = 0 then raise notice 'PASS no rows changed: %', label; else raise exception 'FAIL allowed: %', label; end if;
end $$;
create function public.expect(ok boolean, label text) returns void language plpgsql as $$
begin if ok then raise notice 'PASS %', label; else raise exception 'FAIL %', label; end if; end $$;
grant execute on function public.expect_blocked(text,text), public.expect(boolean,text) to anon, authenticated;

select expect((select count(*) from before_migration b join committee_members c using (id, name, sort_order, status, created_at, updated_at)
  where c.position_title is null and c.photo_path is null) = 2, 'existing records unchanged, new columns empty (migration run twice)');

set role anon;
select expect((select count(*) from committee_members) = 1, 'visitor sees only published members');
select expect((select count(position_title) + count(photo_path) from committee_members) = 0, 'visitor can read the new columns');
select expect_blocked($q$update committee_members set position_title='President'$q$, 'visitor cannot set a position');
select expect_blocked($q$update committee_members set photo_path='x.webp'$q$, 'visitor cannot set a photo');
reset role;
set role authenticated;
set request.jwt.claims = '{"sub":"22222222-2222-2222-2222-222222222222"}';
select expect_blocked($q$update committee_members set position_title='President'$q$, 'non-admin cannot set a position');
select expect_blocked($q$insert into committee_members (name, position_title, status) values ('h','President','published')$q$, 'non-admin cannot add a member');
set request.jwt.claims = '{"sub":"11111111-1111-1111-1111-111111111111"}';
update committee_members set position_title='TEST Sports Coordinator', photo_path='committee/test.webp' where name='TEST Old Draft';
select expect((select photo_path from committee_members where name='TEST Old Draft') = 'committee/test.webp', 'admin can add any position and a photo');
update committee_members set position_title='Secretary' where name='TEST Old Draft';
select expect((select photo_path from committee_members where name='TEST Old Draft') = 'committee/test.webp', 'changing the position keeps the photo');
update committee_members set photo_path=null where name='TEST Old Draft';
insert into committee_members (name) values ('TEST New without position');
select expect(true, 'admin can remove a photo and add a member without a position');
select expect_blocked($q$update committee_members set position_title='   '$q$, 'blank position rejected');
select expect_blocked($q$update committee_members set position_title=repeat('x',81)$q$, 'too-long position rejected');
reset role;
