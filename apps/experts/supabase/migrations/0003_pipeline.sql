-- 0003_pipeline.sql
-- Opportunities, reusable step templates, quiz questions, and the
-- per-user step completion ledger that makes application steps portable
-- across listings.

create table public.opportunities (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  type text not null check (type in ('project_based', 'one_time')),
  currency text not null check (currency in ('USD', 'INR')),
  pay_min numeric not null,
  pay_max numeric not null,
  pay_unit text not null check (pay_unit in ('hour', 'task', 'year')),
  contract_label text not null default 'Hourly contract',
  location_label text not null default 'Remote',
  description_md text not null,
  requirements_md text not null default '',
  status text not null default 'draft' check (status in ('draft', 'published', 'closed')),
  country_gating text[] not null default '{}',
  published_at timestamptz,
  created_by uuid references public.profiles (id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index opportunities_status_idx
  on public.opportunities (status, published_at desc);
create index opportunities_type_idx on public.opportunities (type, status);

alter table public.opportunities enable row level security;

-- Public pages + explore read published listings only.
create policy "opportunities_select_published"
  on public.opportunities for select
  using (status = 'published');

-- Defense in depth: admins may read everything; writes stay service-role.
create policy "opportunities_select_admin"
  on public.opportunities for select
  using (public.is_admin());

create or replace function public.touch_opportunity()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger opportunities_touch
  before update on public.opportunities
  for each row execute function public.touch_opportunity();

create table public.step_templates (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  kind text not null check (kind in ('resume', 'work_authorization', 'screener_quiz', 'assessment', 'custom')),
  description text not null default '',
  instructions_md text not null default '',
  link_url text not null default '',
  is_system boolean not null default false,
  created_by uuid references public.profiles (id),
  created_at timestamptz not null default now()
);

alter table public.step_templates enable row level security;

-- Step/question definitions are not sensitive; wizard needs them.
create policy "step_templates_select_all"
  on public.step_templates for select
  using (true);

insert into public.step_templates (id, name, kind, is_system, description) values
  ('00000000-0000-4000-8000-000000000001', 'Resume', 'resume', true,
   'Upload your most recent resume. Reused for every role that requires it.'),
  ('00000000-0000-4000-8000-000000000002', 'Work Authorization', 'work_authorization', true,
   'Confirm you are legally authorized to work from your location.');

create table public.opportunity_steps (
  id uuid primary key default gen_random_uuid(),
  opportunity_id uuid not null references public.opportunities (id) on delete cascade,
  step_id uuid not null references public.step_templates (id) on delete cascade,
  sort int not null default 0,
  unique (opportunity_id, step_id)
);

create index opportunity_steps_order_idx
  on public.opportunity_steps (opportunity_id, sort);

alter table public.opportunity_steps enable row level security;

-- Visible when the parent opportunity is published (or user is admin).
create policy "opportunity_steps_select_published"
  on public.opportunity_steps for select
  using (
    exists (
      select 1 from public.opportunities o
      where o.id = opportunity_id
        and (o.status = 'published' or public.is_admin())
    )
  );

create table public.quiz_questions (
  id uuid primary key default gen_random_uuid(),
  step_id uuid not null references public.step_templates (id) on delete cascade,
  type text not null check (type in ('short_text', 'long_text', 'single_choice', 'multi_choice', 'dropdown', 'number', 'date')),
  prompt text not null,
  helper_text text not null default '',
  image_path text not null default '',
  options jsonb not null default '[]',
  max_length int,
  required boolean not null default true,
  sort int not null default 0
);

create index quiz_questions_order_idx on public.quiz_questions (step_id, sort);

alter table public.quiz_questions enable row level security;

create policy "quiz_questions_select_all"
  on public.quiz_questions for select
  using (true);

create table public.user_step_completions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  step_id uuid not null references public.step_templates (id) on delete cascade,
  payload jsonb not null default '{}',
  completed_at timestamptz not null default now(),
  unique (user_id, step_id)
);

create index user_step_completions_user_idx
  on public.user_step_completions (user_id);

alter table public.user_step_completions enable row level security;

create policy "completions_select_self"
  on public.user_step_completions for select
  using (user_id = auth.uid());

create policy "completions_insert_self"
  on public.user_step_completions for insert
  with check (user_id = auth.uid() and public.is_active());

create policy "completions_update_self"
  on public.user_step_completions for update
  using (user_id = auth.uid())
  with check (user_id = auth.uid() and public.is_active());

create policy "completions_delete_self"
  on public.user_step_completions for delete
  using (user_id = auth.uid() and public.is_active());
