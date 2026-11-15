-- 0005_admin.sql
-- Admin audit trail and the manually-managed earnings / referral ledgers.
-- No client-facing RLS policies: these tables are read and written by the
-- admin console's service-role services only. Users never see them.

create table public.admin_actions (
  id uuid primary key default gen_random_uuid(),
  admin_id uuid not null references public.profiles (id),
  action text not null,
  target_type text not null,
  target_id text,
  details jsonb not null default '{}',
  created_at timestamptz not null default now()
);

create index admin_actions_created_idx
  on public.admin_actions (created_at desc);
create index admin_actions_target_idx
  on public.admin_actions (target_type, target_id);

alter table public.admin_actions enable row level security;

create table public.earnings_records (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  amount numeric not null,
  currency text not null check (currency in ('USD', 'INR')),
  kind text not null check (kind in ('earnings', 'referral_bonus')),
  description text not null,
  effective_date date not null,
  status text not null default 'recorded' check (status in ('recorded', 'paid')),
  notes text not null default '',
  added_by uuid references public.profiles (id),
  created_at timestamptz not null default now()
);

create index earnings_user_idx
  on public.earnings_records (user_id, effective_date desc);
create index earnings_status_idx on public.earnings_records (status);

alter table public.earnings_records enable row level security;

create table public.referral_records (
  id uuid primary key default gen_random_uuid(),
  referrer_id uuid not null references public.profiles (id) on delete cascade,
  referred_name text not null,
  referred_email text not null,
  status text not null default 'pending' check (status in ('pending', 'completed', 'rejected')),
  bonus_amount numeric not null default 0,
  currency text not null check (currency in ('USD', 'INR')),
  notes text not null default '',
  added_by uuid references public.profiles (id),
  created_at timestamptz not null default now()
);

create index referral_referrer_idx
  on public.referral_records (referrer_id, created_at desc);

alter table public.referral_records enable row level security;

-- Admins may read the ledgers through RLS as well as service role.
create policy "earnings_select_admin"
  on public.earnings_records for select
  using (public.is_admin());

create policy "referrals_select_admin"
  on public.referral_records for select
  using (public.is_admin());
