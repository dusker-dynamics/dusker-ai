-- 0009_security_hardening.sql
-- Audit hardening: protect server-owned verification/onboarding columns,
-- constrain application state changes, expose answer snapshots to their
-- owner, scope reusable completions to published opportunities, and enforce
-- upload limits at the storage boundary (not only in React/server actions).

-- Verification and onboarding completion are server-owned. Trusted server
-- actions use the service-role client after authenticating the caller.
revoke update on public.profiles from authenticated;
grant update (
  full_name, avatar_path,
  linkedin_url, linkedin_no_account, summary,
  has_no_resume
) on public.profiles to authenticated;

-- Pin the signup trigger's search path; every referenced object is already
-- fully qualified, so it does not need a mutable schema lookup path.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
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

-- Users only need to change an application's status. Other columns (notably
-- review_note and opportunity_id) are recruiter/server-owned.
revoke update on public.applications from authenticated;
grant update (status) on public.applications to authenticated;

-- Enforce allowed user transitions even when PostgREST is called directly.
-- The service role remains able to perform recruiter review transitions.
create or replace function public.on_application_status_change()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  new.updated_at = now();

  if auth.role() <> 'service_role' then
    if new.user_id is distinct from old.user_id
       or new.opportunity_id is distinct from old.opportunity_id
       or new.review_note is distinct from old.review_note
       or new.started_at is distinct from old.started_at
       or new.submitted_at is distinct from old.submitted_at then
      raise exception 'Application-owned fields cannot be modified';
    end if;

    if not (
      (old.status = 'in_progress' and new.status in ('in_progress', 'submitted', 'withdrawn'))
      or (old.status = 'submitted' and new.status in ('submitted', 'withdrawn'))
    ) then
      raise exception 'Invalid application status transition';
    end if;

    if old.status = 'in_progress' and new.status = 'submitted' then
      if exists (
        select 1
        from public.opportunity_steps os
        where os.opportunity_id = old.opportunity_id
          and not exists (
            select 1 from public.user_step_completions c
            where c.user_id = old.user_id and c.step_id = os.step_id
          )
      ) then
        raise exception 'Every application step must be completed';
      end if;

      if exists (
        select 1
        from public.opportunity_steps os
        join public.quiz_questions q on q.step_id = os.step_id and q.required
        left join public.user_step_completions c
          on c.user_id = old.user_id and c.step_id = os.step_id
        where os.opportunity_id = old.opportunity_id
          and btrim(coalesce(c.payload -> 'answers' ->> q.id::text, '')) = ''
      ) then
        raise exception 'Every required screening question must be answered';
      end if;
    end if;
  end if;

  if old.status = 'in_progress' and new.status = 'submitted' then
    new.submitted_at = now();
  end if;
  return new;
end;
$$;

-- Owners can read the immutable answer snapshot shown on application detail.
create policy "answers_select_self"
  on public.application_answers for select
  using (
    exists (
      select 1 from public.applications a
      where a.id = application_id and a.user_id = auth.uid()
    )
  );

-- Do not expose unpublished/unattached step templates and screening questions
-- through the public anon API. The wizard only needs definitions attached to
-- a published listing; service-role admin access bypasses RLS.
drop policy if exists "step_templates_select_all" on public.step_templates;
create policy "step_templates_select_published"
  on public.step_templates for select
  using (
    public.is_admin()
    or exists (
      select 1
      from public.opportunity_steps os
      join public.opportunities o on o.id = os.opportunity_id
      where os.step_id = step_templates.id and o.status = 'published'
    )
  );

drop policy if exists "quiz_questions_select_all" on public.quiz_questions;
create policy "quiz_questions_select_published"
  on public.quiz_questions for select
  using (
    public.is_admin()
    or exists (
      select 1
      from public.opportunity_steps os
      join public.opportunities o on o.id = os.opportunity_id
      where os.step_id = quiz_questions.step_id and o.status = 'published'
    )
  );

-- Answers must belong to a question attached to that application's listing.
drop policy if exists "answers_insert_while_progress" on public.application_answers;
create policy "answers_insert_while_progress"
  on public.application_answers for insert
  with check (
    exists (
      select 1
      from public.applications a
      join public.opportunity_steps os on os.opportunity_id = a.opportunity_id
      join public.quiz_questions q on q.step_id = os.step_id
      where a.id = application_id
        and a.user_id = auth.uid()
        and a.status = 'in_progress'
        and q.id = question_id
    )
  );

-- A user may only create/update completion rows for steps currently attached
-- to a published opportunity.
drop policy if exists "completions_insert_self" on public.user_step_completions;
create policy "completions_insert_self"
  on public.user_step_completions for insert
  with check (
    user_id = auth.uid()
    and public.is_active()
    and exists (
      select 1
      from public.opportunity_steps os
      join public.opportunities o on o.id = os.opportunity_id
      where os.step_id = user_step_completions.step_id
        and o.status = 'published'
    )
    and exists (
      select 1 from public.step_templates st
      where st.id = user_step_completions.step_id
        and (
          st.kind = 'screener_quiz'
          or (st.kind in ('assessment', 'custom') and payload ->> 'confirmed' = 'true')
          or (
            st.kind = 'resume'
            and exists (
              select 1 from public.resumes r
              where r.user_id = auth.uid()
                and r.id::text = payload ->> 'resumeId'
                and r.is_active
            )
          )
          or (
            st.kind = 'work_authorization'
            and exists (
              select 1 from public.location_details l
              where l.user_id = auth.uid()
                and l.attested_authorized
                and l.attested_location
                and l.work_auth_verified_at is not null
            )
          )
        )
    )
  );

drop policy if exists "completions_update_self" on public.user_step_completions;
create policy "completions_update_self"
  on public.user_step_completions for update
  using (user_id = auth.uid())
  with check (
    user_id = auth.uid()
    and public.is_active()
    and exists (
      select 1
      from public.opportunity_steps os
      join public.opportunities o on o.id = os.opportunity_id
      where os.step_id = user_step_completions.step_id
        and o.status = 'published'
    )
    and exists (
      select 1 from public.step_templates st
      where st.id = user_step_completions.step_id
        and (
          st.kind = 'screener_quiz'
          or (st.kind in ('assessment', 'custom') and payload ->> 'confirmed' = 'true')
          or (
            st.kind = 'resume'
            and exists (
              select 1 from public.resumes r
              where r.user_id = auth.uid()
                and r.id::text = payload ->> 'resumeId'
                and r.is_active
            )
          )
          or (
            st.kind = 'work_authorization'
            and exists (
              select 1 from public.location_details l
              where l.user_id = auth.uid()
                and l.attested_authorized
                and l.attested_location
                and l.work_auth_verified_at is not null
            )
          )
        )
    )
  );

-- Notification content is server-owned; users may only mark it read/unread.
revoke update on public.notifications from authenticated;
grant update (read_at) on public.notifications to authenticated;

-- Direct Storage API calls must obey the same limits as server actions.
update storage.buckets
set file_size_limit = 5242880,
    allowed_mime_types = array['application/pdf']
where id = 'resumes';

update storage.buckets
set file_size_limit = 2097152,
    allowed_mime_types = array['image/jpeg', 'image/png', 'image/gif']
where id = 'avatars';
