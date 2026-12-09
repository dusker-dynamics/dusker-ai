-- Test doubles only: the isolated postgres:17 image has no Supabase extensions.
-- No HTTP is performed. This tests installer SQL, authorization and job wiring,
-- not real pg_cron/pg_net extension behavior.
create schema vault;
create table vault.decrypted_secrets(name text primary key, decrypted_secret text);
insert into vault.decrypted_secrets values
  ('dusker_admin_origin','https://admin.example.test'),
  ('dusker_admin_cron_secret',repeat('x',64));
create schema cron;
create table cron.job(jobid bigint generated always as identity primary key, jobname text unique,
  schedule text, command text, active boolean default true);
create table cron.job_run_details(runid bigint generated always as identity primary key,jobid bigint,end_time timestamptz);
create function cron.schedule(name text, expression text, sql text) returns bigint language sql as $$
  insert into cron.job(jobname,schedule,command) values (name,expression,sql)
  on conflict(jobname) do update set schedule = excluded.schedule,command = excluded.command,active = true
  returning jobid;
$$;
create schema net;
create table net.requests(id bigint generated always as identity primary key,url text,headers jsonb,timeout integer);
create function net.http_get(url text,params jsonb default '{}',headers jsonb default '{}',timeout_milliseconds integer default 1000)
returns bigint language sql as $$
  insert into net.requests(url,headers,timeout) values (url,headers,timeout_milliseconds) returning id;
$$;
