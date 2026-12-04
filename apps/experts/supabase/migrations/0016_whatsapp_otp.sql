-- Server-only challenges. Plaintext codes never enter the database.
-- Safe to rerun after a partially applied SQL Editor execution.
create table if not exists public.whatsapp_otp_challenges (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  id uuid not null unique,
  phone text not null check (phone ~ '^\+91[0-9]{10}$'),
  code_hash text not null check (code_hash ~ '^[a-f0-9]{64}$'),
  expires_at timestamptz not null,
  ready boolean not null default false,
  attempts integer not null default 0
);
alter table public.whatsapp_otp_challenges enable row level security;
revoke all on public.whatsapp_otp_challenges from anon, authenticated;
grant all on public.whatsapp_otp_challenges to service_role;
create index if not exists otp_rate_limits_phone_idx on public.otp_rate_limits(phone, action, created_at desc);

create or replace function public.reserve_whatsapp_otp(p_user_id uuid, p_phone text, p_id uuid, p_code_hash text)
returns text language plpgsql security definer set search_path = '' as $$
begin
  if p_phone is null or p_code_hash is null or p_phone !~ '^\+91[0-9]{10}$' or p_code_hash !~ '^[a-f0-9]{64}$' then
    raise exception 'Invalid challenge';
  end if;
  -- Serialize both shared-recipient abuse and same-account concurrent requests.
  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(p_phone, 0));
  perform 1 from public.profiles where id = p_user_id and status = 'active' for update;
  if not found then return 'unavailable'; end if;
  if exists (select 1 from public.otp_rate_limits
    where (user_id = p_user_id or phone = p_phone) and action = 'start'
      and created_at > now() - interval '60 seconds') then return 'cooldown'; end if;
  if (select count(*) from public.otp_rate_limits
    where (user_id = p_user_id or phone = p_phone) and action = 'start'
      and created_at > now() - interval '1 hour') >= 5 then return 'throttled'; end if;
  insert into public.otp_rate_limits(user_id, phone, action) values (p_user_id, p_phone, 'start');
  insert into public.whatsapp_otp_challenges(user_id, id, phone, code_hash, expires_at)
    values (p_user_id, p_id, p_phone, p_code_hash, now() + interval '5 minutes')
    on conflict (user_id) do update set id = excluded.id, phone = excluded.phone,
      code_hash = excluded.code_hash, expires_at = excluded.expires_at, ready = false, attempts = 0;
  return 'reserved';
end;
$$;

create or replace function public.check_whatsapp_otp(p_user_id uuid, p_phone text, p_code_hash text)
returns text language plpgsql security definer set search_path = '' as $$
declare challenge public.whatsapp_otp_challenges;
begin
  if p_phone is null or p_code_hash is null or p_phone !~ '^\+91[0-9]{10}$' or p_code_hash !~ '^[a-f0-9]{64}$' then
    return 'invalid';
  end if;
  perform 1 from public.profiles where id = p_user_id and status = 'active' for update;
  if not found then return 'invalid'; end if;
  if (select count(*) from public.otp_rate_limits where user_id = p_user_id
    and action = 'check' and created_at > now() - interval '1 hour') >= 8 then return 'throttled'; end if;
  insert into public.otp_rate_limits(user_id, phone, action) values (p_user_id, p_phone, 'check');
  select * into challenge from public.whatsapp_otp_challenges where user_id = p_user_id for update;
  if not found then return 'invalid'; end if;
  if challenge.expires_at <= now() or challenge.attempts >= 5 then
    delete from public.whatsapp_otp_challenges where user_id = p_user_id;
    return 'invalid';
  end if;
  if not challenge.ready then return 'invalid'; end if;
  update public.whatsapp_otp_challenges set attempts = attempts + 1 where user_id = p_user_id;
  if challenge.phone <> p_phone or challenge.code_hash <> p_code_hash then return 'invalid'; end if;
  update public.profiles set phone = p_phone, phone_verified_at = now() where id = p_user_id;
  delete from public.whatsapp_otp_challenges where user_id = p_user_id;
  return 'verified';
end;
$$;
revoke all on function public.reserve_whatsapp_otp(uuid, text, uuid, text) from public, anon, authenticated;
revoke all on function public.check_whatsapp_otp(uuid, text, text) from public, anon, authenticated;
grant execute on function public.reserve_whatsapp_otp(uuid, text, uuid, text) to service_role;
grant execute on function public.check_whatsapp_otp(uuid, text, text) to service_role;

-- Refresh PostgREST's function cache after manual SQL Editor execution.
notify pgrst, 'reload schema';
