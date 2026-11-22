-- Minimal durable tombstone. Owner UUID is retained only while cleanup needs
-- retry; successful completion clears it. No email, name, reason or file list.
create table public.account_deletion_jobs (
  id uuid primary key default gen_random_uuid(),
  admin_id uuid references public.profiles(id) on delete set null,
  owner_id uuid unique,
  status text not null default 'pending' check (status in ('pending','retry','completed')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  completed_at timestamptz,
  attempts int not null default 0,
  failure_stage text
);
alter table public.account_deletion_jobs enable row level security;
revoke all on public.account_deletion_jobs from anon, authenticated;
grant all on public.account_deletion_jobs to service_role;
