\set ON_ERROR_STOP on
reset role;
create function pg_temp.assert(ok boolean, message text) returns void language plpgsql as $$
begin if ok is distinct from true then raise exception 'Assertion failed: %', message; end if; end;
$$;
insert into auth.users(id,email,raw_user_meta_data)
select ('80000000-0000-0000-0000-' || lpad(i::text,12,'0'))::uuid,
  'bulk' || i || '@example.test','{"full_name":"Bulk user"}'::jsonb from generate_series(1,1105) i;
insert into public.communication_prefs(user_id,looking_for_work,notify_jobs,unsubscribe_all)
select id,true,true,false from public.profiles where id::text like '80000000-%'
on conflict(user_id) do update set looking_for_work = true, notify_jobs = true, unsubscribe_all = false;
insert into public.opportunities(id,slug,title,type,currency,pay_min,pay_max,pay_unit,status,description_md,country_gating)
select ('81000000-0000-0000-0000-' || lpad(i::text,12,'0'))::uuid,
  'bulk-' || i,'Bulk role ' || i,'project_based','USD',10,20,'hour','published','Bulk engineering',array['India']
from generate_series(1,1105) i;
insert into public.opportunity_steps(opportunity_id,step_id)
select id,'00000000-0000-4000-8000-000000000001' from public.opportunities where id::text like '81000000-%';
insert into public.applications(user_id,opportunity_id,status)
select '80000000-0000-0000-0000-000000000001',id,'submitted' from public.opportunities where id::text like '81000000-%';
insert into public.saved_opportunities(user_id,opportunity_id)
select '80000000-0000-0000-0000-000000000001',id from public.opportunities where id::text like '81000000-%';
insert into public.location_details(user_id,country,physical_same)
values ('80000000-0000-0000-0000-000000000001','India',true)
on conflict(user_id) do update set country = 'India', physical_same = true;
insert into public.earnings_records(user_id,amount,currency,kind,description,effective_date,status)
select '80000000-0000-0000-0000-000000000001',2,'USD','earnings','Bulk ledger',current_date,'recorded'
from generate_series(1,1105);

select pg_temp.assert(not has_function_privilege('authenticated','public.search_admin_users(text,text,integer)','EXECUTE'),'private auth email search is service-only');
select pg_temp.assert(not has_function_privilege('anon','public.browse_member_opportunities(jsonb)','EXECUTE'),'member context cannot be read anonymously');
select pg_temp.assert(not has_function_privilege('authenticated','public.claim_delivery(uuid)','EXECUTE'),'clients cannot claim jobs');
select pg_temp.assert(not has_function_privilege('authenticated','public.cleanup_platform_data(integer)','EXECUTE'),'clients cannot purge data');
select pg_temp.assert(not has_table_privilege('authenticated','public.delivery_outbox','SELECT'),'payloads are private');

set role authenticated;
set request.jwt.claim.sub = '80000000-0000-0000-0000-000000000001';
set request.jwt.claim.role = 'authenticated';
select pg_temp.assert((public.browse_member_opportunities('{"query":"Bulk role","eligibleOnly":true,"page":43}')->>'total')::integer = 1105,'eligibility counts beyond 1000 rows');
select pg_temp.assert(jsonb_array_length(public.browse_member_opportunities('{"query":"Bulk role","eligibleOnly":true,"page":43}')->'items') = 24,'deep page is full');
select pg_temp.assert((public.browse_member_opportunities('{"query":"Bulk role","page":43}')->'items'->0->>'steps_total')::integer = 1,'deep-page step count is not truncated');
select pg_temp.assert((public.browse_member_opportunities('{"query":"Bulk role","stepsRemaining":true}')->>'total')::integer = 1105,'remaining steps filter precedes slicing');
select pg_temp.assert((public.member_application_page('active',47)->>'total')::integer = 1105,'member application totals beyond row cap');
select pg_temp.assert(jsonb_array_length(public.member_application_page('active',47)->'items') = 1,'last applications page');
select pg_temp.assert((public.member_saved_page(185)->>'total')::integer = 1105,'all saved items remain reachable');
select pg_temp.assert(jsonb_array_length(public.member_saved_page(185)->'items') = 1,'last bookmarks page');
set request.jwt.claim.sub = '80000000-0000-0000-0000-000000000002';
select pg_temp.assert((public.member_application_page()->>'total')::integer = 0,'other member cannot see applications');
select pg_temp.assert((public.member_saved_page()->>'total')::integer = 0,'other member cannot see bookmarks');
set request.jwt.claim.sub = '80000000-0000-0000-0000-000000000001';
reset role;
insert into public.user_step_completions(user_id,step_id,payload)
values ('80000000-0000-0000-0000-000000000001','00000000-0000-4000-8000-000000000001','{}');
set role authenticated;
select pg_temp.assert((public.browse_member_opportunities('{"query":"Bulk role","stepsRemaining":true}')->>'total')::integer = 0,'completions apply to entire result set');
reset role;
set role service_role;
set request.jwt.claim.role = 'service_role';
select pg_temp.assert((public.search_admin_users('bulk','all',43)->>'total')::integer = 1105,'user search exact count above 1000');
select pg_temp.assert(jsonb_array_length(public.search_admin_users('bulk','all',43)->'items') = 24,'search has database-side pagination');
select pg_temp.assert((public.search_admin_users('bulk1105@example.test')->>'total')::integer = 1,'email search finds late auth records');
select pg_temp.assert((public.admin_earnings_totals()->>'recordedUsd')::numeric >= 2210,'ledger aggregation above row cap');
reset role;

-- Dedicated fixtures also used by the runner's overlapping-transaction tests.
insert into public.opportunities(id,slug,title,type,currency,pay_min,pay_max,pay_unit,status,description_md)
values ('82000000-0000-0000-0000-000000000001','operations-publish','Operations publish','project_based','USD',10,20,'hour','draft','Fixture');
insert into public.applications(id,user_id,opportunity_id,status)
values ('83000000-0000-0000-0000-000000000001','80000000-0000-0000-0000-000000000001','82000000-0000-0000-0000-000000000001','submitted');
-- Existing access-boundaries fixture admin.
select pg_temp.assert(public.transition_opportunity('00000000-0000-0000-0000-000000000002','82000000-0000-0000-0000-000000000001','published') = 'changed','first publish');
select pg_temp.assert((select count(*) >= 1105 from public.notifications where link = '/jobs/operations-publish'),'fanout has no 1000-user cap');
select pg_temp.assert(public.transition_opportunity('00000000-0000-0000-0000-000000000002','82000000-0000-0000-0000-000000000001','published') = 'unchanged','repeat publish is no-op');
select public.transition_opportunity('00000000-0000-0000-0000-000000000002','82000000-0000-0000-0000-000000000001','closed');
select public.transition_opportunity('00000000-0000-0000-0000-000000000002','82000000-0000-0000-0000-000000000001','published');
select pg_temp.assert((select count(*) = count(distinct user_id) from public.notifications where link = '/jobs/operations-publish'),'close/reopen does not repeat announcement');

select public.review_application('00000000-0000-0000-0000-000000000002','83000000-0000-0000-0000-000000000001','in_review','submitted','Review note');
select pg_temp.assert(public.review_application('00000000-0000-0000-0000-000000000002','83000000-0000-0000-0000-000000000001','in_review','submitted','Other') = 'unchanged','repeat decision no-op');
select pg_temp.assert((select count(*) = 1 from public.delivery_outbox where stream_key = 'application/83000000-0000-0000-0000-000000000001'),'one durable email');
select pg_temp.assert((select count(*) = 1 from public.notifications where link = '/applications/83000000-0000-0000-0000-000000000001'),'one transactional notification');

do $$ declare job public.delivery_outbox; replacement public.delivery_outbox; begin
  select * into job from public.claim_delivery();
  perform pg_temp.assert(job.id is not null,'claim due job');
  perform pg_temp.assert(public.prepare_delivery_recipient(job.id,job.lease_token,'first@example.test') = 'first@example.test','freeze provider recipient');
  perform pg_temp.assert(public.prepare_delivery_recipient(job.id,job.lease_token,'changed@example.test') = 'first@example.test','recipient changes cannot alter retry request');
  perform pg_temp.assert((select count(*) = 0 from public.claim_delivery(job.id)),'live lease excludes another worker');
  update public.delivery_outbox set lease_until = now() - interval '1 second' where id = job.id;
  select * into replacement from public.claim_delivery(job.id);
  perform pg_temp.assert(replacement.lease_token <> job.lease_token,'crash recovery gets a new lease');
  perform pg_temp.assert(public.prepare_delivery_recipient(job.id,job.lease_token,'stale@example.test') is null,'stale worker cannot prepare provider request');
  perform pg_temp.assert(not public.finish_delivery(job.id,job.lease_token,true),'stale worker cannot acknowledge');
  perform pg_temp.assert(public.finish_delivery(replacement.id,replacement.lease_token,false,'resend_http_429'),'record retry');
  perform pg_temp.assert((select count(*) = 0 from public.claim_delivery(job.id)),'backoff prevents immediate retry');
  update public.delivery_outbox set available_at = now() - interval '1 second' where id = job.id;
  select * into replacement from public.claim_delivery(job.id);
  perform pg_temp.assert(public.finish_delivery(replacement.id,replacement.lease_token,true,null,'test@example.test','provider-id'),'success ack');
  perform pg_temp.assert((select count(*) = 0 from public.claim_delivery(job.id)),'completed job cannot be reclaimed');
end $$;

do $$ declare job_id uuid; job public.delivery_outbox; begin
  job_id := public.enqueue_delivery('test/expiry','80000000-0000-0000-0000-000000000001','test','{"subject":"x","html":"y","to":"test@example.test"}');
  update public.delivery_outbox set created_at = now() - interval '24 hours' where id = job_id;
  perform pg_temp.assert((select count(*) = 0 from public.claim_delivery(job_id)),'never retry beyond provider idempotency window');
  perform pg_temp.assert((select status = 'failed' from public.delivery_outbox where id = job_id),'expired job is terminal, not silently dropped');
  job_id := public.enqueue_delivery('test/exhaustion','80000000-0000-0000-0000-000000000001','test','{"subject":"x","html":"y"}');
  update public.delivery_outbox set attempts = 7 where id = job_id;
  select * into job from public.claim_delivery(job_id);
  perform public.finish_delivery(job.id,job.lease_token,false,'resend_http_500');
  perform pg_temp.assert((select status = 'failed' and attempts = 8 from public.delivery_outbox where id = job_id),'eight attempts dead-letter the job');
  job_id := public.enqueue_delivery('verification/1','80000000-0000-0000-0000-000000000001','email_verification','{"subject":"x","html":"y","to":"verify@example.test"}');
  perform pg_temp.assert(public.enqueue_delivery('verification/2','80000000-0000-0000-0000-000000000001','email_verification','{"subject":"other","html":"other","to":"verify@example.test"}') = job_id,'concurrent verification admission dedupes per minute');
end $$;

do $$ declare first_id uuid; second_id uuid; job public.delivery_outbox; begin
  first_id := public.enqueue_delivery('test/ordered/1','80000000-0000-0000-0000-000000000001','test','{"heading":"first","body":"x"}');
  second_id := public.enqueue_delivery('test/ordered/2','80000000-0000-0000-0000-000000000001','test','{"heading":"second","body":"x"}');
  update public.delivery_outbox set stream_key = 'test/order', created_at = now() - interval '2 seconds' where id = first_id;
  update public.delivery_outbox set stream_key = 'test/order', created_at = now() - interval '1 second' where id = second_id;
  perform pg_temp.assert((select count(*) = 0 from public.claim_delivery(second_id)),'newer decision cannot overtake pending older decision');
  select * into job from public.claim_delivery(first_id);
  perform public.finish_delivery(job.id,job.lease_token,true);
  perform pg_temp.assert((select count(*) = 1 from public.claim_delivery(second_id)),'next decision is admitted after completion');
end $$;

-- Inject an in-app failure and prove the decision/outbox/audit transaction rolls back.
insert into public.applications(id,user_id,opportunity_id,status)
values ('83000000-0000-0000-0000-000000000002','80000000-0000-0000-0000-000000000002','82000000-0000-0000-0000-000000000001','submitted');
create function pg_temp.fail_notification() returns trigger language plpgsql as $$
begin
  if new.link = '/applications/83000000-0000-0000-0000-000000000002' then raise exception 'injected_notification_failure'; end if;
  return new;
end $$;
create trigger test_notification_failure before insert on public.notifications for each row execute function pg_temp.fail_notification();
do $$ begin
  begin
    perform public.review_application('00000000-0000-0000-0000-000000000002','83000000-0000-0000-0000-000000000002','accepted','submitted','');
    raise exception 'Expected injected failure';
  exception when raise_exception then
    if sqlerrm <> 'injected_notification_failure' then raise; end if;
  end;
  perform pg_temp.assert((select status = 'submitted' from public.applications where id = '83000000-0000-0000-0000-000000000002'),'notification failure rolls back decision');
  perform pg_temp.assert(not exists(select 1 from public.delivery_outbox where dedupe_key = 'application/83000000-0000-0000-0000-000000000002/accepted'),'failed transaction queues no email');
  perform pg_temp.assert(not exists(select 1 from public.admin_actions where target_id = '83000000-0000-0000-0000-000000000002'),'failed transaction adds no audit');
end $$;
drop trigger test_notification_failure on public.notifications;

-- Maintenance is bounded and does not erase active throttle windows.
insert into public.whatsapp_otp_challenges(user_id,id,phone,code_hash,expires_at) values
  ('80000000-0000-0000-0000-000000000002',gen_random_uuid(),'+919999999992',repeat('a',64),now() - interval '2 days'),
  ('80000000-0000-0000-0000-000000000003',gen_random_uuid(),'+919999999993',repeat('a',64),now() + interval '5 minutes');
insert into public.otp_rate_limits(user_id,action,created_at)
select '80000000-0000-0000-0000-000000000001','start',now() - interval '8 days' from generate_series(1,5);
insert into public.otp_rate_limits(user_id,action) values ('80000000-0000-0000-0000-000000000001','start');
select pg_temp.assert((public.cleanup_platform_data(2)->>'rateLimits')::integer = 2,'cleanup batch bound');
select pg_temp.assert((select count(*) >= 1 from public.otp_rate_limits where created_at > now() - interval '1 hour'),'active rate history retained');
select pg_temp.assert(exists(select 1 from public.whatsapp_otp_challenges where user_id = '80000000-0000-0000-0000-000000000003'),'active challenge retained');
select pg_temp.assert(not exists(select 1 from public.whatsapp_otp_challenges where user_id = '80000000-0000-0000-0000-000000000002'),'old expired challenge cleaned');
-- Leave a fresh draft for actual concurrent calls from separate database sessions.
insert into public.opportunities(id,slug,title,type,currency,pay_min,pay_max,pay_unit,status,description_md)
values ('82000000-0000-0000-0000-000000000002','concurrent-publish','Concurrent publish','project_based','USD',10,20,'hour','draft','Fixture');
select public.enqueue_delivery('test/concurrent-claim','80000000-0000-0000-0000-000000000001','test','{"heading":"x","body":"y"}');
