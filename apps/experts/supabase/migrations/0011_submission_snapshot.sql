-- Capture evidence in the same transaction as the status change, including
-- direct PostgREST submissions. No question/template FK can erase this record.
create table public.application_snapshots (
  application_id uuid primary key references public.applications(id) on delete cascade,
  captured_at timestamptz not null default now(),
  opportunity jsonb not null,
  steps jsonb not null
);
alter table public.application_snapshots enable row level security;
revoke all on public.application_snapshots from anon, authenticated;
grant select on public.application_snapshots to authenticated, service_role;
create policy snapshots_read on public.application_snapshots for select using (
  public.is_admin() or exists (
    select 1 from public.applications a where a.id = application_id and a.user_id = auth.uid()
  )
);

create function public.capture_application_submission() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  listing public.opportunities;
  step record;
  question record;
  completion jsonb;
  answer text;
  choices jsonb;
  evidence jsonb := '[]'::jsonb;
  questions jsonb;
begin
  if old.status <> 'in_progress' or new.status <> 'submitted' then return new; end if;
  if not exists (select 1 from public.profiles p where p.id = new.user_id
    and p.status = 'active' and p.onboarding_completed_at is not null and p.phone_verified_at is not null) then
    raise exception 'Complete onboarding and verify your phone before submitting';
  end if;
  select * into listing from public.opportunities where id = new.opportunity_id for share;
  if listing.status <> 'published' then raise exception 'This opportunity is no longer accepting applications'; end if;
  if cardinality(listing.country_gating) > 0 and not exists (
    select 1 from public.location_details l where l.user_id = new.user_id
      and (case when l.physical_same then l.country else l.physical_country end) = any(listing.country_gating)
  ) then raise exception 'Your working country does not meet this opportunity requirement'; end if;
  -- Discard legacy partial captures only while still a draft. Any subsequent
  -- validation failure rolls back this deletion and every other write.
  delete from public.application_answers where application_id = new.id;
  for step in select t.*, os.sort from public.opportunity_steps os
    join public.step_templates t on t.id = os.step_id
    where os.opportunity_id = new.opportunity_id order by os.sort, os.id
  loop
    select c.payload into completion from public.user_step_completions c
      where c.user_id = new.user_id and c.step_id = step.id for share;
    if completion is null then raise exception 'Complete every application step'; end if;
    if step.kind in ('assessment', 'custom') and completion->>'confirmed' is distinct from 'true' then
      raise exception 'Confirm every application step';
    end if;
    if step.kind = 'resume' and not exists (select 1 from public.resumes r where r.user_id = new.user_id
      and r.id::text = completion->>'resumeId' and r.is_active) then raise exception 'Confirm your active resume'; end if;
    if step.kind = 'work_authorization' and not exists (select 1 from public.location_details l
      where l.user_id = new.user_id and l.attested_authorized and l.attested_location
      and l.work_auth_verified_at is not null) then raise exception 'Confirm work authorization'; end if;
    questions := '[]'::jsonb;
    for question in select * from public.quiz_questions where step_id = step.id order by sort, id
    loop
      answer := completion->'answers'->>question.id::text;
      if question.required and btrim(coalesce(answer, '')) = '' then raise exception 'Answer every required question'; end if;
      if coalesce(answer, '') <> '' then
        if jsonb_typeof(completion->'answers'->question.id::text) <> 'string'
          or length(answer) > coalesce(question.max_length, 5000) then raise exception 'Invalid answer format or length'; end if;
        if question.type in ('single_choice', 'dropdown') and not (question.options ? answer) then raise exception 'Invalid choice'; end if;
        if question.type = 'multi_choice' then
          choices := answer::jsonb;
          if jsonb_typeof(choices) <> 'array' then raise exception 'Invalid choices'; end if;
          if jsonb_array_length(choices) = 0 or exists (select 1 from jsonb_array_elements(choices) c
            where jsonb_typeof(c) <> 'string' or not (question.options @> jsonb_build_array(c))) then raise exception 'Invalid choices'; end if;
        end if;
        if question.type = 'number' and (btrim(answer) = '' or lower(answer) in ('nan','infinity','-infinity')) then raise exception 'Invalid number'; end if;
        if question.type = 'number' then perform answer::numeric; end if;
        if question.type = 'date' then
          if answer !~ '^\d{4}-\d{2}-\d{2}$' then raise exception 'Invalid date'; end if;
          perform answer::date;
        end if;
        insert into public.application_answers(application_id, question_id, answer) values (new.id, question.id, answer);
      end if;
      questions := questions || jsonb_build_array(to_jsonb(question) || jsonb_build_object('answer', answer));
    end loop;
    evidence := evidence || jsonb_build_array(to_jsonb(step) || jsonb_build_object('payload', completion, 'questions', questions));
  end loop;
  insert into public.application_snapshots(application_id, opportunity, steps)
    values (new.id, to_jsonb(listing), evidence);
  insert into public.notifications(user_id, kind, title, body, link) values
    (new.user_id, 'application_submitted', 'Applied: ' || listing.title,
     'Your application was submitted. We will notify you when there is an update.', '/applications/' || new.id::text);
  return new;
end;
$$;
revoke all on function public.capture_application_submission() from public;
create trigger applications_submission_snapshot before update on public.applications
  for each row execute function public.capture_application_submission();
