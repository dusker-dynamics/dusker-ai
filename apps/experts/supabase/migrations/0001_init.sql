-- 0001_init.sql
-- Extensions, RLS helpers, profiles (+ signup trigger), bans, deletion
-- requests, OTP rate limiting.
-- NOTE: profiles is created BEFORE the sql-language helpers below —
-- `language sql` function bodies are validated at CREATE time, so the
-- table must exist first. Policies are lazily evaluated and can come after.

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  role text not null default 'user'
    check (role in ('user', 'admin')),
  status text not null default 'active'
    check (status in ('active', 'banned')),
  full_name text not null default '',
  avatar_path text,
  phone text,
  phone_verified_at timestamptz,
  linkedin_url text,
  linkedin_no_account boolean not null default false,
  linkedin_verified_at timestamptz,
  summary text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index profiles_role_idx on public.profiles (role);
create index profiles_status_idx on public.profiles (status);

-- RLS helpers (validated now that profiles exists; used by policies everywhere).
create or replace function public.is_active()
returns boolean
language sql
stable
as $$
  select coalesce((
    select true from public.profiles
    where id = auth.uid() and status = 'active'
  ), false);
$$;

create or replace function public.is_admin()
returns boolean
language sql
stable
as $$
  select coalesce((
    select true from public.profiles
    where id = auth.uid() and role = 'admin'
  ), false);
$$;

alter table public.profiles enable row level security;

create policy "profiles_select_self_or_admin"
  on public.profiles for select
  using (id = auth.uid() or public.is_admin());

create policy "profiles_update_self"
  on public.profiles for update
  using (id = auth.uid())
  with check (id = auth.uid());

-- Users may never update their own role/status from the client.
revoke update on public.profiles from authenticated;
grant update (
  full_name, avatar_path, phone, phone_verified_at,
  linkedin_url, linkedin_no_account, linkedin_verified_at, summary
) on public.profiles to authenticated;

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, linkedin_url)
  values (
    new.id,
    coalesce(
      new.raw_user_meta_data ->> 'full_name',
      new.raw_user_meta_data ->> 'name',
      ''
    ),
    nullif(new.raw_user_meta_data ->> 'linkedin_url', '')
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

create table public.bans (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  reason text not null,
  banned_by uuid references public.profiles (id),
  banned_at timestamptz not null default now(),
  lifted_at timestamptz,
  lift_note text
);

create index bans_user_idx on public.bans (user_id, banned_at desc);

alter table public.bans enable row level security;

create policy "bans_select_self"
  on public.bans for select
  using (user_id = auth.uid());

create table public.deletion_requests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  reason text,
  status text not null default 'pending' check (status in ('pending', 'processed', 'rejected')),
  requested_at timestamptz not null default now(),
  processed_by uuid references public.profiles (id),
  processed_at timestamptz,
  note text
);

create index deletion_requests_pending_idx
  on public.deletion_requests (status, requested_at);

alter table public.deletion_requests enable row level security;

create policy "deletion_requests_select_self"
  on public.deletion_requests for select
  using (user_id = auth.uid());

create policy "deletion_requests_insert_self"
  on public.deletion_requests for insert
  with check (user_id = auth.uid() and status = 'pending');

create table public.otp_rate_limits (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles (id) on delete cascade,
  phone text,
  action text not null check (action in ('start', 'check')),
  created_at timestamptz not null default now()
);

create index otp_rate_limits_lookup_idx
  on public.otp_rate_limits (user_id, action, created_at desc);

alter table public.otp_rate_limits enable row level security;
-- No client policies: managed entirely by server services.
