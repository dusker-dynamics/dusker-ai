-- 0002_profile.sql
-- Profile sub-tables (resumes … preferences) with owner-only RLS.
-- All rows belong to their user; insert/update/delete guarded by
-- public.is_active() so banned users cannot write.

create table public.resumes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  path text not null,
  original_name text not null,
  size_bytes bigint not null,
  is_active boolean not null default true,
  uploaded_at timestamptz not null default now()
);

create unique index resumes_active_idx
  on public.resumes (user_id) where is_active;

create table public.education (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  school text not null,
  degree text not null,
  major text not null default '',
  gpa numeric,
  start_year int not null,
  end_year int not null,
  sort int not null default 0,
  created_at timestamptz not null default now()
);

create table public.work_experience (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  company text not null,
  role text not null,
  city text not null default '',
  country text not null default '',
  start_year int not null,
  end_year int,
  description text not null default '',
  sort int not null default 0,
  created_at timestamptz not null default now()
);

create table public.projects (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  name text not null,
  start_year int not null,
  end_year int,
  description text not null default '',
  sort int not null default 0,
  created_at timestamptz not null default now()
);

create table public.publications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  title text not null,
  venue text not null default '',
  year int not null,
  link text not null default '',
  description text not null default '',
  sort int not null default 0,
  created_at timestamptz not null default now()
);

create table public.certifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  name text not null,
  issuer text not null default '',
  year int not null,
  link text not null default '',
  sort int not null default 0,
  created_at timestamptz not null default now()
);

create table public.awards (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  title text not null,
  issuer text not null default '',
  year int not null,
  description text not null default '',
  sort int not null default 0,
  created_at timestamptz not null default now()
);

create table public.coding_profiles (
  user_id uuid primary key references public.profiles (id) on delete cascade,
  hackerrank text not null default '',
  github text not null default '',
  codechef text not null default '',
  codeforces text not null default ''
);

create table public.profile_links (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  kind text not null check (kind in ('portfolio', 'other')),
  label text not null default '',
  url text not null,
  sort int not null default 0,
  created_at timestamptz not null default now()
);

create table public.skills (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  name text not null,
  sort int not null default 0,
  unique (user_id, name)
);

create table public.languages (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  name text not null,
  proficiency text not null default 'fluent'
    check (proficiency in ('native', 'fluent', 'conversational', 'basic')),
  unique (user_id, name)
);

create table public.hobbies (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  name text not null,
  sort int not null default 0,
  unique (user_id, name)
);

create table public.location_details (
  user_id uuid primary key references public.profiles (id) on delete cascade,
  country text not null default '',
  state text not null default '',
  city text not null default '',
  postal_code text not null default '',
  physical_same boolean not null default true,
  physical_country text not null default '',
  physical_state text not null default '',
  physical_city text not null default '',
  physical_postal_code text not null default '',
  date_of_birth date,
  attested_authorized boolean not null default false,
  attested_location boolean not null default false,
  work_auth_verified_at timestamptz
);

create table public.availability (
  user_id uuid primary key references public.profiles (id) on delete cascade,
  start_availability text not null default 'immediately',
  hours_per_week int not null default 40,
  timezone text not null default '(UTC+05:30) Chennai, Kolkata, Mumbai, New Delhi',
  updated_at timestamptz not null default now()
);

create table public.availability_hours (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  day int not null check (day between 0 and 6),
  unavailable boolean not null default false,
  ranges jsonb not null default '[]',
  unique (user_id, day)
);

create table public.availability_exceptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  date date not null,
  kind text not null check (kind in ('unavailable', 'custom')),
  ranges jsonb not null default '[]',
  note text not null default '',
  unique (user_id, date)
);

create table public.work_preferences (
  user_id uuid primary key references public.profiles (id) on delete cascade,
  domains text[] not null default '{}',
  other_domains text[] not null default '{}',
  min_comp_full_time numeric,
  min_comp_part_time numeric
);

create table public.communication_prefs (
  user_id uuid primary key references public.profiles (id) on delete cascade,
  looking_for_work boolean not null default true,
  channel_email boolean not null default true,
  channel_sms boolean not null default false,
  type_full_time boolean not null default true,
  type_part_time boolean not null default true,
  type_referral boolean not null default false,
  notify_jobs boolean not null default true,
  notify_updates boolean not null default true,
  unsubscribe_all boolean not null default false
);

-- Owner-only RLS for every table in this migration.
do $$
declare
  tbl text;
begin
  foreach tbl in array array[
    'resumes', 'education', 'work_experience', 'projects', 'publications',
    'certifications', 'awards', 'coding_profiles', 'profile_links', 'skills',
    'languages', 'hobbies', 'location_details', 'availability',
    'availability_hours', 'availability_exceptions', 'work_preferences',
    'communication_prefs'
  ] loop
    execute format('alter table public.%I enable row level security', tbl);

    execute format(
      'create policy %I on public.%I for select using (user_id = auth.uid())',
      tbl || '_select_self', tbl);
    execute format(
      'create policy %I on public.%I for insert with check (user_id = auth.uid() and public.is_active())',
      tbl || '_insert_self', tbl);
    execute format(
      'create policy %I on public.%I for update using (user_id = auth.uid()) with check (user_id = auth.uid() and public.is_active())',
      tbl || '_update_self', tbl);
    execute format(
      'create policy %I on public.%I for delete using (user_id = auth.uid() and public.is_active())',
      tbl || '_delete_self', tbl);
  end loop;
end $$;
