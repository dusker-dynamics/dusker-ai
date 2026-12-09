\set ON_ERROR_STOP on
create function pg_temp.assert(ok boolean, message text) returns void language plpgsql as $$
begin if ok is distinct from true then raise exception 'Assertion failed: %', message; end if; end;
$$;
select pg_temp.assert((select count(*) = 2 from cron.job where jobname like 'dusker-%'),'installer reruns do not duplicate jobs');
select pg_temp.assert((select schedule = '*/5 * * * *' from cron.job where jobname = 'dusker-delivery-retries'),'five-minute retries');
select pg_temp.assert((select schedule = '15 * * * *' from cron.job where jobname = 'dusker-retention-cleanup'),'hourly cleanup');
select pg_temp.assert(not has_schema_privilege('authenticated','dusker_ops','USAGE'),'no public operations schema access');
select pg_temp.assert(not has_function_privilege('service_role','dusker_ops.delivery_config()','EXECUTE'),'Vault config not exposed to service API');
select pg_temp.assert(not has_function_privilege('anon','dusker_ops.dispatch_deliveries()','EXECUTE'),'anonymous callers cannot trigger worker');
select dusker_ops.dispatch_deliveries();
select pg_temp.assert((select url = 'https://admin.example.test/api/cron/deliveries' and
  headers->>'Authorization' = 'Bearer ' || repeat('x',64) and timeout = 250000 from net.requests),'dispatch uses configured endpoint and bearer');
select pg_temp.assert((select count(*) = 1 from dusker_ops.delivery_dispatches),'request ID recorded without secret');
update vault.decrypted_secrets set decrypted_secret = 'https://other.example.test' where name = 'dusker_admin_origin';
select dusker_ops.dispatch_deliveries();
select pg_temp.assert((select url = 'https://other.example.test/api/cron/deliveries' from net.requests order by id desc limit 1),'Vault URL rotation needs no rescheduling');
update vault.decrypted_secrets set decrypted_secret = 'http://localhost:3002' where name = 'dusker_admin_origin';
do $$ begin
  begin
    perform dusker_ops.dispatch_deliveries();
    raise exception 'Localhost accepted';
  exception when raise_exception then
    if sqlerrm not like 'Set Vault dusker_admin_origin%' then raise; end if;
  end;
end $$;
update vault.decrypted_secrets set decrypted_secret = 'https://admin.example.test' where name = 'dusker_admin_origin';
update vault.decrypted_secrets set decrypted_secret = 'short' where name = 'dusker_admin_cron_secret';
do $$ begin
  begin
    perform dusker_ops.dispatch_deliveries();
    raise exception 'Short secret accepted';
  exception when raise_exception then
    if sqlerrm not like 'Set Vault dusker_admin_cron_secret%' then raise; end if;
  end;
end $$;
insert into cron.job(jobname,schedule,command) values ('unrelated','0 0 * * *','select 1');
insert into cron.job_run_details(jobid,end_time) select jobid,now() - interval '8 days' from cron.job;
select dusker_ops.cleanup();
select pg_temp.assert((select count(*) = 1 from cron.job_run_details),'cleanup retains unrelated jobs history');
