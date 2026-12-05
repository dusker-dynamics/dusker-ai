-- Durable email delivery, transactional decisions and once-per-listing announcements.
begin;
create table public.delivery_outbox (
  id uuid primary key default gen_random_uuid(),
  dedupe_key text not null unique,
  user_id uuid not null references public.profiles(id) on delete cascade,
  kind text not null,
  payload jsonb not null,
  stream_key text,
  status text not null default 'pending' check (status in ('pending','processing','sent','failed')),
  attempts integer not null default 0,
  available_at timestamptz not null default now(),
  lease_token uuid,
  lease_until timestamptz,
  last_error text,
  created_at timestamptz not null default clock_timestamp(),
  finished_at timestamptz
);
alter table public.delivery_outbox enable row level security;
revoke all on public.delivery_outbox from anon, authenticated;
grant all on public.delivery_outbox to service_role;
create index delivery_outbox_due on public.delivery_outbox(status, available_at, created_at);
create index delivery_outbox_stream on public.delivery_outbox(stream_key, created_at);

-- A permanent announcement marker survives close/reopen and worker retention.
create table public.opportunity_announcements (
  opportunity_id uuid primary key references public.opportunities(id) on delete cascade,
  created_at timestamptz not null default now()
);
alter table public.opportunity_announcements enable row level security;
revoke all on public.opportunity_announcements from anon, authenticated;
grant all on public.opportunity_announcements to service_role;
-- Existing published listings were already announced by the old application.
insert into public.opportunity_announcements(opportunity_id)
  select id from public.opportunities where published_at is not null or status = 'published';

create function public.enqueue_delivery(p_key text, p_user_id uuid, p_kind text, p_payload jsonb)
returns uuid language plpgsql security definer set search_path = '' as $$
declare result uuid;
begin
  if p_kind = 'email_verification' then
    perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(p_user_id::text || '/email_verification',0));
    select id into result from public.delivery_outbox where user_id = p_user_id and kind = p_kind
      and payload->>'to' = p_payload->>'to' and created_at > now() - interval '60 seconds'
      order by created_at desc limit 1;
    if result is not null then return result; end if;
  end if;
  insert into public.delivery_outbox(dedupe_key,user_id,kind,payload)
    values (p_key,p_user_id,p_kind,p_payload) on conflict (dedupe_key) do nothing;
  select id into result from public.delivery_outbox where dedupe_key = p_key and user_id = p_user_id;
  if result is null then raise exception 'Delivery key conflict'; end if;
  return result;
end;
$$;

create function public.claim_delivery(p_id uuid default null)
returns setof public.delivery_outbox language plpgsql security definer set search_path = '' as $$
begin
  -- A crashed last attempt and expired provider idempotency windows are terminal.
  update public.delivery_outbox set status = 'failed', finished_at = now(),
    last_error = 'delivery_window_exhausted', lease_token = null, lease_until = null
    where (p_id is null or id = p_id) and status in ('pending','processing')
      and (status = 'pending' or lease_until <= now())
      and (attempts >= 8 or created_at <= now() - interval '23 hours');
  return query
  with candidate as (
    select d.id from public.delivery_outbox d
    where (p_id is null or d.id = p_id) and d.created_at > now() - interval '23 hours'
      and d.attempts < 8 and ((d.status = 'pending' and d.available_at <= now())
        or (d.status = 'processing' and d.lease_until <= now()))
      and (d.stream_key is null or not exists (
        select 1 from public.delivery_outbox prior where prior.stream_key = d.stream_key
          and (prior.created_at,prior.id) < (d.created_at,d.id) and prior.status in ('pending','processing')
      ))
    order by d.created_at,d.id for update skip locked limit 1
  ) update public.delivery_outbox d set status = 'processing', attempts = attempts + 1,
      lease_token = gen_random_uuid(), lease_until = now() + interval '90 seconds'
    from candidate c where d.id = c.id returning d.*;
end;
$$;

create function public.finish_delivery(p_id uuid, p_lease uuid, p_success boolean,
  p_error text default null, p_email text default null, p_provider_id text default null)
returns boolean language plpgsql security definer set search_path = '' as $$
declare job public.delivery_outbox;
begin
  select * into job from public.delivery_outbox where id = p_id and status = 'processing'
    and lease_token = p_lease for update;
  if not found then return false; end if;
  update public.delivery_outbox set
    status = case when p_success then 'sent' when attempts >= 8 then 'failed' else 'pending' end,
    finished_at = case when p_success or attempts >= 8 then now() else null end,
    available_at = now() + make_interval(secs => least(3600, (60 * power(2, attempts - 1))::integer)),
    last_error = case when p_success then null else left(p_error,100) end,
    payload = case when p_success then jsonb_build_object('to',coalesce(payload->>'to',p_email)) else payload end,
    lease_token = null, lease_until = null where id = p_id;
  if p_email is not null then
    insert into public.email_log(user_id,kind,to_email,provider_id,error)
      values (job.user_id,job.kind,p_email,p_provider_id,case when p_success then null else left(p_error,100) end);
  end if;
  return true;
end;
$$;

-- Freeze the recipient before the first provider request. Retries with the same
-- Resend idempotency key must use the exact same body even after an email change.
create function public.prepare_delivery_recipient(p_id uuid, p_lease uuid, p_email text)
returns text language plpgsql security definer set search_path = '' as $$
declare recipient text;
begin
  if p_email is null or p_email = '' then raise exception 'Recipient unavailable'; end if;
  update public.delivery_outbox set payload = case when payload->>'to' is null then
    jsonb_set(payload,'{to}',to_jsonb(p_email)) else payload end
    where id = p_id and status = 'processing' and lease_token = p_lease and lease_until > clock_timestamp()
    returning payload->>'to' into recipient;
  return recipient;
end;
$$;

create function public.transition_opportunity(p_actor uuid, p_id uuid, p_status text)
returns text language plpgsql security definer set search_path = '' as $$
declare listing public.opportunities; announcement uuid;
begin
  perform 1 from public.profiles where id = p_actor and role = 'admin' and status = 'active' for share;
  if not found then raise exception 'Active admin required'; end if;
  if p_status is null or p_status not in ('draft','published','closed') then raise exception 'Invalid status'; end if;
  select * into listing from public.opportunities where id = p_id for update;
  if not found then raise exception 'Opportunity not found'; end if;
  if listing.status = p_status then return 'unchanged'; end if;
  update public.opportunities set status = p_status,
    published_at = case when p_status = 'published' then coalesce(published_at,now()) else published_at end
    where id = p_id;
  insert into public.admin_actions(admin_id,action,target_type,target_id,details)
    values (p_actor,'opportunity_' || p_status,'opportunity',p_id,
      jsonb_build_object('title',listing.title,'from',listing.status));
  if p_status = 'published' then
    insert into public.opportunity_announcements(opportunity_id) values (p_id)
      on conflict do nothing returning opportunity_id into announcement;
    if announcement is not null then
      -- Database-side INSERT SELECT is not truncated by PostgREST's row cap.
      insert into public.notifications(user_id,kind,title,body,link)
        select c.user_id,'job_published','New opportunity: ' || listing.title,
          'A new project just opened for applications.','/jobs/' || listing.slug
        from public.communication_prefs c join public.profiles p on p.id = c.user_id
        where p.status = 'active' and c.looking_for_work and c.notify_jobs and not c.unsubscribe_all;
    end if;
  end if;
  return 'changed';
end;
$$;

create function public.review_application(p_actor uuid, p_id uuid, p_status text, p_expected text, p_note text default '')
returns text language plpgsql security definer set search_path = '' as $$
declare app public.applications; listing_title text; heading text; body text;
begin
  perform 1 from public.profiles where id = p_actor and role = 'admin' and status = 'active' for share;
  if not found then raise exception 'Active admin required'; end if;
  if p_status is null or p_status not in ('in_review','accepted','rejected') then raise exception 'Invalid status'; end if;
  select * into app from public.applications where id = p_id for update;
  if not found then raise exception 'Application not found'; end if;
  if app.status = p_status then return 'unchanged'; end if;
  if app.status is distinct from p_expected then raise exception 'Application changed; refresh before reviewing'; end if;
  if app.status not in ('submitted','in_review') then raise exception 'Only submitted applications can be reviewed'; end if;
  select title into listing_title from public.opportunities where id = app.opportunity_id;
  heading := case p_status when 'in_review' then 'Your application is in review'
    when 'accepted' then 'You have been accepted' else 'Update on your application' end;
  body := case p_status when 'in_review' then 'The recruiting team is reviewing your application now.'
    when 'accepted' then 'Congratulations — the team wants to move forward. Watch your email for next steps.'
    else 'After careful review, the team has decided not to move forward this time. Keep applying — new projects open regularly.' end;
  update public.applications set status = p_status, review_note = coalesce(p_note,'') where id = p_id;
  insert into public.notifications(user_id,kind,title,body,link)
    values (app.user_id,'application_' || p_status,heading,body || ' (' || listing_title || ')','/applications/' || p_id::text);
  insert into public.delivery_outbox(dedupe_key,user_id,kind,payload,stream_key)
    values ('application/' || p_id::text || '/' || p_status,app.user_id,'application_' || p_status,
      jsonb_build_object('title',listing_title,'heading',heading,'body',body,'note',coalesce(p_note,'')),
      'application/' || p_id::text) on conflict do nothing;
  insert into public.admin_actions(admin_id,action,target_type,target_id,details)
    values (p_actor,'application_' || p_status,'application',p_id,
      jsonb_build_object('note',coalesce(p_note,''),'previousStatus',app.status));
  return 'changed';
end;
$$;

-- Bounded maintenance preserves the entire one-hour throttle window.
create function public.cleanup_platform_data(p_limit integer default 1000)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare challenges integer; rates integer; deliveries integer; expired integer;
  n integer := least(greatest(coalesce(p_limit,1000),1),5000);
begin
  update public.delivery_outbox set status = 'failed', finished_at = now(), last_error = 'delivery_window_exhausted',
    lease_token = null, lease_until = null where id in (
      select id from public.delivery_outbox where status in ('pending','processing')
        and created_at <= now() - interval '23 hours' and (status = 'pending' or lease_until <= now())
      order by created_at for update skip locked limit n);
  get diagnostics expired = row_count;
  delete from public.whatsapp_otp_challenges where user_id in (
    select user_id from public.whatsapp_otp_challenges where expires_at < now() - interval '1 day'
    order by expires_at for update skip locked limit n);
  get diagnostics challenges = row_count;
  delete from public.otp_rate_limits where id in (
    select id from public.otp_rate_limits where created_at < now() - interval '7 days'
    order by created_at for update skip locked limit n);
  get diagnostics rates = row_count;
  delete from public.delivery_outbox where id in (
    select id from public.delivery_outbox where
      (status = 'sent' and finished_at < now() - interval '7 days') or
      (status = 'failed' and finished_at < now() - interval '30 days')
    order by finished_at for update skip locked limit n);
  get diagnostics deliveries = row_count;
  return jsonb_build_object('challenges',challenges,'rateLimits',rates,'deliveries',deliveries,'expiredDeliveries',expired);
end;
$$;
create index whatsapp_challenges_expiry_idx on public.whatsapp_otp_challenges(expires_at);
create index otp_rate_limits_retention_idx on public.otp_rate_limits(created_at);

create function public.reject_deletion_request(p_actor uuid, p_id uuid, p_note text)
returns text language plpgsql security definer set search_path = '' as $$
declare request public.deletion_requests; heading text := 'Your deletion request was declined';
begin
  perform 1 from public.profiles where id = p_actor and role = 'admin' and status = 'active' for share;
  if not found then raise exception 'Active admin required'; end if;
  select * into request from public.deletion_requests where id = p_id for update;
  if not found then raise exception 'Request not found'; end if;
  if request.status = 'rejected' then return 'unchanged'; end if;
  if request.status <> 'pending' then raise exception 'Request already processed'; end if;
  update public.deletion_requests set status = 'rejected', processed_at = now(), note = p_note where id = p_id;
  insert into public.notifications(user_id,kind,title,body)
    values (request.user_id,'deletion_rejected',heading,coalesce(nullif(p_note,''),'Contact support for details.'));
  perform public.enqueue_delivery('deletion/' || p_id::text,request.user_id,'deletion_rejected',
    jsonb_build_object('heading',heading,'body','Your account deletion request was reviewed and declined.','note',coalesce(p_note,'')));
  insert into public.admin_actions(admin_id,action,target_type,target_id,details)
    values (p_actor,'deletion_request_rejected','deletion_request',p_id,jsonb_build_object('note',p_note));
  return 'changed';
end;
$$;
revoke all on function public.enqueue_delivery(text,uuid,text,jsonb), public.claim_delivery(uuid),
  public.finish_delivery(uuid,uuid,boolean,text,text,text), public.prepare_delivery_recipient(uuid,uuid,text),
  public.transition_opportunity(uuid,uuid,text),
  public.review_application(uuid,uuid,text,text,text), public.reject_deletion_request(uuid,uuid,text),
  public.cleanup_platform_data(integer) from public,anon,authenticated;
grant execute on function public.enqueue_delivery(text,uuid,text,jsonb), public.claim_delivery(uuid),
  public.finish_delivery(uuid,uuid,boolean,text,text,text), public.prepare_delivery_recipient(uuid,uuid,text),
  public.transition_opportunity(uuid,uuid,text),
  public.review_application(uuid,uuid,text,text,text), public.reject_deletion_request(uuid,uuid,text),
  public.cleanup_platform_data(integer) to service_role;
notify pgrst, 'reload schema';
commit;
