\set ON_ERROR_STOP on
create function pg_temp.assert(ok boolean, message text) returns void language plpgsql as $$
begin if ok is distinct from true then raise exception 'Assertion failed: %', message; end if; end;
$$;
insert into auth.users(id) values
  ('00000000-0000-0000-0000-000000000020'), ('00000000-0000-0000-0000-000000000021');

select pg_temp.assert(not has_table_privilege('authenticated', 'public.whatsapp_otp_challenges', 'SELECT'), 'clients cannot read hashes');
select pg_temp.assert(not has_function_privilege('authenticated', 'public.check_whatsapp_otp(uuid,text,text)', 'EXECUTE'), 'clients cannot bypass server hashing');
select pg_temp.assert(not has_function_privilege('anon', 'public.reserve_whatsapp_otp(uuid,text,uuid,text)', 'EXECUTE'), 'anonymous callers cannot reserve');
set role service_role;
select pg_temp.assert(public.reserve_whatsapp_otp('00000000-0000-0000-0000-000000000020', '+919876543210', gen_random_uuid(), repeat('a',64)) = 'reserved', 'reserve');
select pg_temp.assert(public.reserve_whatsapp_otp('00000000-0000-0000-0000-000000000020', '+919876543210', gen_random_uuid(), repeat('b',64)) = 'cooldown', 'account cooldown');
select pg_temp.assert(public.reserve_whatsapp_otp('00000000-0000-0000-0000-000000000021', '+919876543210', gen_random_uuid(), repeat('b',64)) = 'cooldown', 'recipient cooldown across accounts');
select pg_temp.assert(public.check_whatsapp_otp('00000000-0000-0000-0000-000000000020', '+919876543210', repeat('a',64)) = 'invalid', 'unsent challenge cannot verify');
update public.whatsapp_otp_challenges set ready = true;
select pg_temp.assert(public.check_whatsapp_otp('00000000-0000-0000-0000-000000000021', '+919876543210', repeat('a',64)) = 'invalid', 'account isolation');
select pg_temp.assert(public.check_whatsapp_otp('00000000-0000-0000-0000-000000000020', '+919876543211', repeat('a',64)) = 'invalid', 'phone binding');
select pg_temp.assert(public.check_whatsapp_otp('00000000-0000-0000-0000-000000000020', '+919876543210', null) = 'invalid', 'null hash cannot bypass comparison');
select pg_temp.assert(public.check_whatsapp_otp('00000000-0000-0000-0000-000000000020', '+919876543210', repeat('a',64)) = 'verified', 'correct code');
select pg_temp.assert((select phone = '+919876543210' and phone_verified_at is not null from public.profiles where id = '00000000-0000-0000-0000-000000000020'), 'profile stamped atomically');
select pg_temp.assert(public.check_whatsapp_otp('00000000-0000-0000-0000-000000000020', '+919876543210', repeat('a',64)) = 'invalid', 'replay rejected');

delete from public.otp_rate_limits;
select public.reserve_whatsapp_otp('00000000-0000-0000-0000-000000000020', '+919876543211', gen_random_uuid(), repeat('a',64));
update public.whatsapp_otp_challenges set ready = true, expires_at = now() - interval '1 second';
select pg_temp.assert(public.check_whatsapp_otp('00000000-0000-0000-0000-000000000020', '+919876543211', repeat('a',64)) = 'invalid', 'five-minute expiry enforced');
select pg_temp.assert((select phone = '+919876543210' from public.profiles where id = '00000000-0000-0000-0000-000000000020'), 'failed verification preserves previously verified number');

delete from public.otp_rate_limits;
select public.reserve_whatsapp_otp('00000000-0000-0000-0000-000000000020', '+919876543210', gen_random_uuid(), repeat('a',64));
update public.otp_rate_limits set created_at = now() - interval '61 seconds';
select pg_temp.assert(public.reserve_whatsapp_otp('00000000-0000-0000-0000-000000000020', '+919876543210', gen_random_uuid(), repeat('b',64)) = 'reserved', 'resend replaces challenge');
update public.whatsapp_otp_challenges set ready = true;
select pg_temp.assert(public.check_whatsapp_otp('00000000-0000-0000-0000-000000000020', '+919876543210', repeat('a',64)) = 'invalid', 'old code rejected');
do $$ begin
  for i in 1..4 loop
    perform pg_temp.assert(public.check_whatsapp_otp('00000000-0000-0000-0000-000000000020', '+919876543210', repeat('a',64)) = 'invalid', 'wrong guess rejected');
  end loop;
end $$;
select pg_temp.assert(public.check_whatsapp_otp('00000000-0000-0000-0000-000000000020', '+919876543210', repeat('b',64)) = 'invalid', 'five wrong guesses exhaust challenge');

delete from public.otp_rate_limits;
insert into public.otp_rate_limits(user_id, phone, action, created_at)
select '00000000-0000-0000-0000-000000000020', '+919876543210', 'start', now() - interval '2 minutes' from generate_series(1,5);
select pg_temp.assert(public.reserve_whatsapp_otp('00000000-0000-0000-0000-000000000020', '+919876543212', gen_random_uuid(), repeat('a',64)) = 'throttled', 'hourly account limit across phones');
select pg_temp.assert(public.reserve_whatsapp_otp('00000000-0000-0000-0000-000000000021', '+919876543210', gen_random_uuid(), repeat('a',64)) = 'throttled', 'hourly recipient limit across accounts');
insert into public.otp_rate_limits(user_id, phone, action)
select '00000000-0000-0000-0000-000000000020', '+919876543210', 'check' from generate_series(1,8);
select pg_temp.assert(public.check_whatsapp_otp('00000000-0000-0000-0000-000000000020', '+919876543210', repeat('a',64)) = 'throttled', 'hourly check limit');
reset role;

\set member '00000000-0000-0000-0000-000000000020'
select pg_temp.assert(not has_function_privilege('authenticated', 'public.update_personal_info(uuid,text,text,text,boolean)', 'EXECUTE'), 'member cannot call personal-info RPC');
select pg_temp.assert(not has_function_privilege('anon', 'public.update_personal_info(uuid,text,text,text,boolean)', 'EXECUTE'), 'anon cannot call personal-info RPC');
set role service_role;
select phone_verified_at as stamp from public.profiles where id = :'member' \gset
select pg_temp.assert(public.update_personal_info(:'member', 'New name', '+919876543210', null, true), 'active member updated');
select pg_temp.assert((select phone_verified_at = :'stamp'::timestamptz and full_name = 'New name' and linkedin_no_account and linkedin_url is null from public.profiles where id = :'member'), 'unchanged phone preserves exact stamp');
select public.update_personal_info(:'member', 'New name', '+919876543211', 'https://example.test/member', false);
select pg_temp.assert((select phone = '+919876543211' and phone_verified_at is null and linkedin_url = 'https://example.test/member' and not linkedin_no_account from public.profiles where id = :'member'), 'changed phone clears stamp');
update public.profiles set phone_verified_at = now() where id = :'member';
select public.update_personal_info(:'member', 'New name', null, null, true);
select pg_temp.assert((select phone is null and phone_verified_at is null from public.profiles where id = :'member'), 'removing phone clears stamp');
select pg_temp.assert(not public.update_personal_info(gen_random_uuid(), 'Missing', null, null, true), 'missing member not updated');
update public.profiles set status = 'banned' where id = '00000000-0000-0000-0000-000000000021';
select pg_temp.assert(not public.update_personal_info('00000000-0000-0000-0000-000000000021', 'Inactive', null, null, true), 'inactive member not updated');
reset role;
