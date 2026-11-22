\set ON_ERROR_STOP on
create function pg_temp.assert(ok boolean, message text) returns void language plpgsql as $$
begin
  if ok is distinct from true then raise exception 'Assertion failed: %', message; end if;
end;
$$;

-- Assert effective privileges, including inherited/table/column grants.
select pg_temp.assert(not has_column_privilege('authenticated', 'public.profiles', column_name, 'UPDATE'),
  'protected column must not be editable: ' || column_name)
from unnest(array['role', 'status', 'phone', 'phone_verified_at', 'linkedin_verified_at',
  'email_verified_at', 'onboarding_step', 'onboarding_completed_at']) column_name;
select pg_temp.assert(has_column_privilege('authenticated', 'public.profiles', 'full_name', 'UPDATE'),
  'ordinary profile field remains editable');
select pg_temp.assert(not has_column_privilege('anon', 'public.profiles', 'full_name', 'UPDATE'),
  'anonymous clients cannot edit profiles');

insert into auth.users (id) values
  ('00000000-0000-0000-0000-000000000001'),
  ('00000000-0000-0000-0000-000000000002'),
  ('00000000-0000-0000-0000-000000000003');
update public.profiles set role = 'admin' where id in
  ('00000000-0000-0000-0000-000000000002', '00000000-0000-0000-0000-000000000003');
update public.profiles set status = 'banned' where id = '00000000-0000-0000-0000-000000000003';
insert into public.opportunities
  (id, slug, title, type, currency, pay_min, pay_max, pay_unit, description_md, status)
values ('10000000-0000-0000-0000-000000000001', 'test-role', 'Test role',
  'project_based', 'USD', 10, 20, 'hour', 'Isolated fixture', 'published');

set role authenticated;
set request.jwt.claim.role = 'authenticated';
set request.jwt.claim.sub = '00000000-0000-0000-0000-000000000001';
select pg_temp.assert(not public.is_admin(), 'ordinary user is not admin');
update public.profiles set full_name = 'Updated' where id = auth.uid();
select pg_temp.assert((select full_name = 'Updated' from public.profiles where id = auth.uid()), 'own field update');
do $$
begin
  begin
    update public.profiles set phone_verified_at = now() where id = auth.uid();
    raise exception 'forged phone verification was accepted';
  exception when insufficient_privilege then null;
  end;
  begin
    update public.profiles set onboarding_completed_at = now() where id = auth.uid();
    raise exception 'forged onboarding was accepted';
  exception when insufficient_privilege then null;
  end;
  begin
    update public.profiles set avatar_path = '00000000-0000-0000-0000-000000000002/avatar.jpg' where id = auth.uid();
    raise exception 'cross-owner metadata accepted';
  exception when check_violation then null;
  end;
end;
$$;
insert into storage.objects (bucket_id, name) values ('resumes', '00000000-0000-0000-0000-000000000001/resume.pdf');
insert into public.applications (user_id, opportunity_id)
values (auth.uid(), '10000000-0000-0000-0000-000000000001');
do $$
begin
  begin
    insert into storage.objects (bucket_id, name) values ('resumes', '00000000-0000-0000-0000-000000000002/resume.pdf');
    raise exception 'cross-owner upload accepted';
  exception when insufficient_privilege then null;
  end;
end;
$$;
set request.jwt.claim.sub = '00000000-0000-0000-0000-000000000002';
select pg_temp.assert(public.is_admin(), 'active admin recognized');
select pg_temp.assert((select count(*) = 3 from public.profiles), 'active admin can read profiles');
set request.jwt.claim.sub = '00000000-0000-0000-0000-000000000003';
select pg_temp.assert(not public.is_admin(), 'banned admin rejected');
select pg_temp.assert((select count(*) = 1 from public.profiles), 'banned admin cannot read other profiles');
do $$
begin
  begin
    insert into storage.objects (bucket_id, name) values ('resumes', '00000000-0000-0000-0000-000000000003/resume.pdf');
    raise exception 'banned upload accepted';
  exception when insufficient_privilege then null;
  end;
end;
$$;
reset role;

-- Existing valid JWT claims must stop permitting writes once status changes.
update public.profiles set status = 'banned' where id = '00000000-0000-0000-0000-000000000001';
set role authenticated;
set request.jwt.claim.sub = '00000000-0000-0000-0000-000000000001';
do $$
declare affected integer;
begin
  update public.profiles set full_name = 'Forbidden' where id = auth.uid();
  get diagnostics affected = row_count;
  if affected <> 0 then raise exception 'banned profile update succeeded'; end if;
  update public.applications set status = 'submitted' where user_id = auth.uid();
  get diagnostics affected = row_count;
  if affected <> 0 then raise exception 'banned application update succeeded'; end if;
  delete from storage.objects where bucket_id = 'resumes';
  get diagnostics affected = row_count;
  if affected <> 0 then raise exception 'banned file deletion succeeded'; end if;
end;
$$;
reset role;

select pg_temp.assert(public.is_owned_storage_path('00000000-0000-0000-0000-000000000001',
  '00000000-0000-0000-0000-000000000001/folder/resume.pdf'), 'valid owner path');
select pg_temp.assert(not public.is_owned_storage_path('00000000-0000-0000-0000-000000000001', path), 'unsafe path: ' || path)
from unnest(array[
  '00000000-0000-0000-0000-000000000002/resume.pdf',
  '00000000-0000-0000-0000-000000000001/../other.pdf',
  '00000000-0000-0000-0000-000000000001/%2e%2e/other.pdf',
  '00000000-0000-0000-0000-000000000001//resume.pdf',
  '00000000-0000-0000-0000-000000000001/resume.pdf?other',
  E'00000000-0000-0000-0000-000000000001/folder\\other.pdf'
]) path;
