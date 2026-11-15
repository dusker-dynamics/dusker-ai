-- 0004_applications.sql
-- Applications (one per user per opportunity), immutable answers, saved
-- listings, in-app notifications, and an email log.

create table public.applications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  opportunity_id uuid not null references public.opportunities (id) on delete cascade,
  status text not null default 'in_progress'
    check (status in ('in_progress', 'submitted', 'in_review', 'accepted', 'rejected', 'withdrawn')),
  review_note text not null default '',
  started_at timestamptz not null default now(),
  submitted_at timestamptz,
  updated_at timestamptz not null default now(),
  unique (user_id, opportunity_id)
);

create index applications_user_idx on public.applications (user_id, updated_at desc);
create index applications_opportunity_idx on public.applications (opportunity_id, status);

alter table public.applications enable row level security;

create policy "applications_select_self"
  on public.applications for select
  using (user_id = auth.uid());

create policy "applications_insert_self"
  on public.applications for insert
  with check (
    user_id = auth.uid()
    and status = 'in_progress'
    and public.is_active()
    and exists (
      select 1 from public.opportunities o
      where o.id = opportunity_id and o.status = 'published'
    )
  );

-- Once submitted, users can only withdraw; admins act via service role.
create policy "applications_update_self"
  on public.applications for update
  using (user_id = auth.uid() and status in ('in_progress', 'submitted'))
  with check (user_id = auth.uid());

create or replace function public.on_application_status_change()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  if old.status = 'in_progress' and new.status = 'submitted' then
    new.submitted_at = now();
  end if;
  -- Users may not re-open a submitted application client-side.
  if old.status <> 'in_progress' and new.status in ('in_progress') then
    raise exception 'Submitted applications cannot be modified';
  end if;
  return new;
end;
$$;

create trigger applications_status_guard
  before update on public.applications
  for each row execute function public.on_application_status_change();

create table public.application_answers (
  id uuid primary key default gen_random_uuid(),
  application_id uuid not null references public.applications (id) on delete cascade,
  question_id uuid not null references public.quiz_questions (id) on delete cascade,
  answer text not null default '',
  answered_at timestamptz not null default now(),
  unique (application_id, question_id)
);

create index application_answers_app_idx
  on public.application_answers (application_id);

alter table public.application_answers enable row level security;

-- Answers can only be created while the application is in progress, and can
-- never be updated or deleted by the user: immutable after submit.
create policy "answers_insert_while_progress"
  on public.application_answers for insert
  with check (
    exists (
      select 1 from public.applications a
      where a.id = application_id
        and a.user_id = auth.uid()
        and a.status = 'in_progress'
    )
  );

create table public.saved_opportunities (
  user_id uuid not null references public.profiles (id) on delete cascade,
  opportunity_id uuid not null references public.opportunities (id) on delete cascade,
  saved_at timestamptz not null default now(),
  primary key (user_id, opportunity_id)
);

alter table public.saved_opportunities enable row level security;

create policy "saved_select_self"
  on public.saved_opportunities for select
  using (user_id = auth.uid());

create policy "saved_insert_self"
  on public.saved_opportunities for insert
  with check (user_id = auth.uid() and public.is_active());

create policy "saved_delete_self"
  on public.saved_opportunities for delete
  using (user_id = auth.uid() and public.is_active());

create table public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  kind text not null,
  title text not null,
  body text not null default '',
  link text not null default '',
  read_at timestamptz,
  created_at timestamptz not null default now()
);

create index notifications_user_idx
  on public.notifications (user_id, created_at desc);

alter table public.notifications enable row level security;

create policy "notifications_select_self"
  on public.notifications for select
  using (user_id = auth.uid());

create policy "notifications_update_self"
  on public.notifications for update
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

create policy "notifications_delete_self"
  on public.notifications for delete
  using (user_id = auth.uid());

create table public.email_log (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles (id) on delete set null,
  kind text not null,
  to_email text not null,
  provider_id text,
  sent_at timestamptz not null default now(),
  error text
);

alter table public.email_log enable row level security;
-- Written by services only.
