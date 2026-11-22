-- Each material question change forks only this listing's step. Existing
-- completion IDs no longer satisfy the revised step; other listings stay put.
create function public.version_screening_question(actor uuid, listing_id uuid, source_step uuid,
  source_question uuid, operation text, value jsonb default '{}'::jsonb) returns uuid
language plpgsql security definer set search_path = '' as $$
declare
  old_step public.step_templates;
  next_step uuid;
  next_question uuid;
  q public.quiz_questions;
  copied_id uuid;
begin
  if not exists (select 1 from public.profiles where id = actor and role = 'admin' and status = 'active') then raise exception 'Active admin required'; end if;
  if operation not in ('add','update','delete') then raise exception 'Invalid operation'; end if;
  perform 1 from public.opportunities where id = listing_id for update;
  if source_question is not null then select step_id into source_step from public.quiz_questions where id = source_question; end if;
  if not exists (select 1 from public.opportunity_steps where opportunity_id = listing_id and step_id = source_step) then
    raise exception 'This step changed. Refresh before editing.';
  end if;
  select * into old_step from public.step_templates where id = source_step;
  if old_step.kind <> 'screener_quiz' then raise exception 'Questions require a screening step'; end if;
  insert into public.step_templates(name, kind, description, instructions_md, link_url, created_by)
    values (old_step.name, old_step.kind, old_step.description, old_step.instructions_md, old_step.link_url, actor) returning id into next_step;
  for q in select * from public.quiz_questions where step_id = source_step order by sort, id loop
    if q.id = source_question and operation = 'delete' then continue; end if;
    insert into public.quiz_questions(step_id, type, prompt, helper_text, image_path, options, max_length, required, sort)
      values (next_step, q.type, q.prompt, q.helper_text, q.image_path, q.options, q.max_length, q.required, q.sort) returning id into copied_id;
    if q.id = source_question then next_question := copied_id; end if;
  end loop;
  if operation = 'add' then
    insert into public.quiz_questions(step_id, type, prompt, helper_text, options, max_length, required, sort)
    values (next_step, value->>'type', value->>'prompt', coalesce(value->>'helperText',''), coalesce(value->'options','[]'),
      (value->>'maxLength')::int, coalesce((value->>'required')::boolean,true),
      coalesce((select max(sort)+1 from public.quiz_questions where step_id=next_step),0)) returning id into next_question;
  elsif operation = 'update' then
    if next_question is null then raise exception 'Question not found'; end if;
    update public.quiz_questions set type=value->>'type', prompt=value->>'prompt', helper_text=coalesce(value->>'helperText',''),
      options=coalesce(value->'options','[]'), max_length=(value->>'maxLength')::int,
      required=coalesce((value->>'required')::boolean,true) where id=next_question;
  end if;
  update public.opportunity_steps set step_id=next_step where opportunity_id=listing_id and step_id=source_step;
  insert into public.admin_actions(admin_id, action, target_type, target_id, details)
    values (actor, 'screening_version_created', 'opportunity', listing_id,
      jsonb_build_object('previousStep',source_step,'newStep',next_step,'operation',operation));
  return next_step;
end;
$$;
revoke all on function public.version_screening_question(uuid, uuid, uuid, uuid, text, jsonb) from public, anon, authenticated;
grant execute on function public.version_screening_question(uuid, uuid, uuid, uuid, text, jsonb) to service_role;
