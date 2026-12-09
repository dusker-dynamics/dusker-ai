-- Run as postgres in Supabase SQL Editor, once the Admin HTTPS app is deployed.
-- Prerequisites: enable Cron (pg_cron), pg_net and Vault in the dashboard.
-- Add Vault secrets named dusker_admin_origin and dusker_admin_cron_secret.
-- The latter must equal Admin's CRON_SECRET. Never paste it into this file.
-- Intentionally separate from migrations: schedules are environment-specific.
begin;

do $$ begin
  if to_regclass('vault.decrypted_secrets') is null or to_regclass('cron.job') is null
    or to_regprocedure('net.http_get(text,jsonb,jsonb,integer)') is null then
    raise exception 'Enable Supabase Cron, pg_net and Vault first';
  end if;
  if to_regprocedure('public.cleanup_platform_data(integer)') is null then
    raise exception 'Apply platform migrations through 0018 first';
  end if;
end $$;

create schema if not exists dusker_ops;
revoke all on schema dusker_ops from public,anon,authenticated,service_role;

create or replace function dusker_ops.delivery_config()
returns table(origin text, bearer text)
language plpgsql security definer set search_path = '' as $$
begin
  select rtrim(decrypted_secret,'/') into origin from vault.decrypted_secrets where name = 'dusker_admin_origin';
  select decrypted_secret into bearer from vault.decrypted_secrets where name = 'dusker_admin_cron_secret';
  if origin is null or origin !~ '^https://[a-zA-Z0-9][a-zA-Z0-9.-]*[a-zA-Z0-9]$'
    or origin ~* '^https://(localhost|127\.|0\.|169\.254\.|10\.|192\.168\.|172\.(1[6-9]|2[0-9]|3[01])\.)'
    or origin !~ '\.' then
    raise exception 'Set Vault dusker_admin_origin to the deployed public Admin HTTPS origin, without a path';
  end if;
  if bearer is null or length(bearer) < 32 or bearer ~ '[[:space:]]' then
    raise exception 'Set Vault dusker_admin_cron_secret to Admin CRON_SECRET (at least 32 characters)';
  end if;
  return next;
end;
$$;

create table if not exists dusker_ops.delivery_dispatches (
  request_id bigint primary key,
  dispatched_at timestamptz not null default now()
);
revoke all on dusker_ops.delivery_dispatches from public,anon,authenticated,service_role;

create or replace function dusker_ops.dispatch_deliveries()
returns bigint language plpgsql security definer set search_path = '' as $$
declare config record; request_id bigint;
begin
  select * into config from dusker_ops.delivery_config();
  select net.http_get(
    url := config.origin || '/api/cron/deliveries',
    headers := jsonb_build_object('Authorization','Bearer ' || config.bearer),
    timeout_milliseconds := 250000
  ) into request_id;
  insert into dusker_ops.delivery_dispatches(request_id) values (request_id);
  return request_id;
end;
$$;

create or replace function dusker_ops.cleanup()
returns jsonb language plpgsql security definer set search_path = '' as $$
declare result jsonb;
begin
  result := public.cleanup_platform_data(5000);
  -- Only this application's completed cron history, never other tenants' jobs.
  delete from cron.job_run_details where runid in (
    select r.runid from cron.job_run_details r join cron.job j on j.jobid = r.jobid
    where j.jobname in ('dusker-delivery-retries','dusker-retention-cleanup')
      and r.end_time < now() - interval '7 days'
    order by r.end_time limit 5000);
  delete from dusker_ops.delivery_dispatches where request_id in (
    select request_id from dusker_ops.delivery_dispatches
    where dispatched_at < now() - interval '7 days' order by dispatched_at limit 5000);
  return result;
end;
$$;

revoke all on function dusker_ops.delivery_config(), dusker_ops.dispatch_deliveries(), dusker_ops.cleanup()
  from public,anon,authenticated,service_role;

-- Validate before installing either job. No HTTP request or cleanup is run here.
do $$ begin perform origin from dusker_ops.delivery_config(); end $$;

-- Stable names upsert the same jobs when this installer is run again.
select cron.schedule('dusker-delivery-retries','*/5 * * * *','select dusker_ops.dispatch_deliveries();');
select cron.schedule('dusker-retention-cleanup','15 * * * *','select dusker_ops.cleanup();');
commit;

-- Safe confirmation: no Vault values or authorization headers.
select jobname,schedule,active from cron.job
where jobname in ('dusker-delivery-retries','dusker-retention-cleanup');
