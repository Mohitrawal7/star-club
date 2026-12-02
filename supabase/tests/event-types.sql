-- LOCAL TESTING ONLY. Run after local-stubs.sql, setup.sql, then this file from the repository root.
\set ON_ERROR_STOP on
create table before_types as select * from public.events;
\i supabase/004-more-event-types.sql
\i supabase/004-more-event-types.sql
do $$
declare c text;
begin
  if exists (select * from before_types except select * from public.events) then raise exception 'FAIL existing events changed'; end if;
  raise notice 'PASS existing events unchanged';
  foreach c in array array['Sports','Creative','Volunteer work','Festivals','Picnics & outings'] loop
    insert into public.events (slug,title,category,summary,start_date,end_date,venue,organizer)
    values ('t-'||md5(c),'TEST',c,'TEST','2027-01-01','2027-01-01','TEST','TEST');
    raise notice 'PASS accepts %', c;
  end loop;
  begin
    insert into public.events (slug,title,category,summary,start_date,end_date,venue,organizer)
    values ('t-bad','TEST','Other','TEST','2027-01-01','2027-01-01','TEST','TEST');
    raise exception 'FAIL accepted unknown type';
  exception when check_violation then raise notice 'PASS rejects unknown type (%)', sqlerrm;
  end;
end $$;
