-- LOCAL TESTING ONLY. Run after local-stubs.sql, setup.sql and 002-social-posts.sql.
\set ON_ERROR_STOP on
create function public.expect_blocked(q text, label text) returns void language plpgsql as $$
declare n bigint; begin
  begin execute q; get diagnostics n = row_count;
  exception when insufficient_privilege or check_violation then raise notice 'PASS blocked: %', label; return; end;
  if n = 0 then raise notice 'PASS no rows changed: %', label; else raise exception 'FAIL allowed: %', label; end if;
end $$;
create function public.expect(ok boolean, label text) returns void language plpgsql as $$
begin if ok then raise notice 'PASS %', label; else raise exception 'FAIL %', label; end if; end $$;
grant execute on function public.expect_blocked(text,text), public.expect(boolean,text) to anon, authenticated;
insert into auth.users values ('11111111-1111-1111-1111-111111111111','a@test.local'),('22222222-2222-2222-2222-222222222222','b@test.local');
insert into public.admins (user_id) values ('11111111-1111-1111-1111-111111111111');
insert into public.social_posts (platform,caption,post_url,status) values
  ('Facebook','shown','https://example.com/1','published'), ('Facebook','hidden','https://example.com/2','draft');

set role anon;
select expect((select count(*) from social_posts)=1, 'visitor sees only published');
select expect_blocked($q$insert into social_posts (platform,caption,post_url,status) values ('Facebook','x','https://x.test','published')$q$, 'visitor insert');
select expect_blocked($q$update social_posts set caption='hacked'$q$, 'visitor update');
select expect_blocked('delete from social_posts', 'visitor delete');
reset role;
set role authenticated;
set request.jwt.claims = '{"sub":"22222222-2222-2222-2222-222222222222"}';
select expect((select count(*) from social_posts)=1, 'non-admin sees only published');
select expect_blocked($q$insert into social_posts (platform,caption,post_url,status) values ('Facebook','x','https://x.test','published')$q$, 'non-admin insert');
select expect_blocked($q$update social_posts set caption='hacked'$q$, 'non-admin update');
select expect_blocked('delete from social_posts', 'non-admin delete');
set request.jwt.claims = '{"sub":"11111111-1111-1111-1111-111111111111"}';
select expect((select count(*) from social_posts)=2, 'admin sees drafts');
insert into social_posts (platform,caption,post_url) values ('Instagram','new','https://example.com/3');
update social_posts set status='published' where caption='new';
select expect((select count(*) from social_posts where status='published')=2, 'admin can add and publish');
select expect_blocked($q$insert into social_posts (platform,caption,post_url) values ('Facebook','x','javascript:alert(1)')$q$, 'unsafe link');
select expect_blocked($q$insert into social_posts (platform,caption,post_url) values ('MySpace','x','https://x.test')$q$, 'unknown platform');
delete from social_posts where caption='new';
select expect((select count(*) from social_posts)=2, 'admin can delete');
reset role;
