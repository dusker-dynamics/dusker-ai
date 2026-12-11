\set ON_ERROR_STOP on
create function pg_temp.assert(ok boolean, message text) returns void language plpgsql as $$
begin if ok is distinct from true then raise exception 'Assertion failed: %', message; end if; end;
$$;
reset role;
insert into auth.users(id) values ('00000000-0000-0000-0000-000000000010');
update public.profiles set onboarding_completed_at = now(), phone_verified_at = now() where id = '00000000-0000-0000-0000-000000000010';
insert into public.opportunities(id, slug, title, type, currency, pay_min, pay_max, pay_unit, status, description_md)
values ('10000000-0000-0000-0000-000000000010', 'submission-test', 'Original title', 'project_based', 'USD', 10, 20, 'hour', 'published', 'Fixture');
insert into public.step_templates(id, name, kind) values ('20000000-0000-0000-0000-000000000010', 'Screening', 'screener_quiz');
insert into public.opportunity_steps(opportunity_id, step_id) values ('10000000-0000-0000-0000-000000000010', '20000000-0000-0000-0000-000000000010');
insert into public.quiz_questions(id, step_id, type, prompt, options) values
('30000000-0000-0000-0000-000000000010', '20000000-0000-0000-0000-000000000010', 'multi_choice', 'Original prompt', '["A","B"]');
set role authenticated;
set request.jwt.claim.role = 'authenticated';
set request.jwt.claim.sub = '00000000-0000-0000-0000-000000000010';
insert into public.applications(user_id, opportunity_id) values (auth.uid(), '10000000-0000-0000-0000-000000000010');
insert into public.user_step_completions(user_id, step_id, payload) values (auth.uid(), '20000000-0000-0000-0000-000000000010',
'{"answers":{"30000000-0000-0000-0000-000000000010":"[\"invalid\"]"}}');
do $$ begin
  begin
    update public.applications set status = 'submitted' where user_id = auth.uid();
    raise exception 'invalid choices accepted';
  exception when raise_exception then
    if sqlerrm <> 'Invalid choices' then raise; end if;
  end;
end $$;
select pg_temp.assert((select status = 'in_progress' from public.applications where user_id = auth.uid()), 'failed submission remains draft');
select pg_temp.assert((select count(*) = 0 from public.application_snapshots), 'failed transaction captures no snapshot');
update public.user_step_completions set payload = '{"answers":{"30000000-0000-0000-0000-000000000010":"[\"A\",\"B\"]"}}' where user_id = auth.uid();
update public.applications set status = 'submitted' where user_id = auth.uid();
update public.applications set status = 'submitted' where user_id = auth.uid();
select pg_temp.assert((select count(*) = 1 from public.application_snapshots), 'one immutable capture on retries');
select pg_temp.assert((select count(*) = 1 from public.notifications where user_id = auth.uid()), 'one submission notification');
select pg_temp.assert((select count(*) = 1 from public.application_answers), 'answers captured');
reset role;
delete from public.quiz_questions where id = '30000000-0000-0000-0000-000000000010';
select pg_temp.assert((select steps->0->'questions'->0->>'prompt' = 'Original prompt' from public.application_snapshots), 'question deletion preserves historical evidence');
select pg_temp.assert(not has_table_privilege('authenticated', 'public.application_snapshots', 'UPDATE'), 'snapshots cannot be edited by clients');

set role authenticated;
select public.add_active_resume('00000000-0000-0000-0000-000000000010/first.pdf', 'First.pdf', 1024);
select public.add_active_resume('00000000-0000-0000-0000-000000000010/second.pdf', 'Second.pdf', 2048);
select pg_temp.assert((select count(*) = 1 from public.resumes where is_active and user_id = auth.uid()), 'only one active resume');
do $$ begin
  begin
    perform public.activate_resume('99999999-0000-0000-0000-000000000000');
    raise exception 'missing resume accepted';
  exception when raise_exception then
    if sqlerrm <> 'Resume not found' then raise; end if;
  end;
end $$;
select pg_temp.assert((select original_name = 'Second.pdf' from public.resumes where is_active and user_id = auth.uid()), 'invalid target leaves active resume intact');
do $$ begin
  begin
    perform public.add_active_resume('00000000-0000-0000-0000-000000000001/other.pdf', 'Other.pdf', 1024);
    raise exception 'cross-owner resume accepted';
  exception when check_violation then null;
  end;
end $$;
select pg_temp.assert((select count(*) = 2 from public.resumes where user_id = auth.uid()), 'invalid insert rolls back');
reset role;
select pg_temp.assert(not has_column_privilege('anon', 'public.step_templates', 'instructions_md', 'SELECT'), 'anonymous instructions hidden');
select pg_temp.assert(not has_column_privilege('anon', 'public.step_templates', 'link_url', 'SELECT'), 'anonymous assessment URL hidden');
select pg_temp.assert(not has_table_privilege('anon', 'public.quiz_questions', 'SELECT'), 'anonymous screening questions hidden');
select pg_temp.assert(has_column_privilege('anon', 'public.step_templates', 'name', 'SELECT'), 'safe step summary available');
select public.version_screening_question('00000000-0000-0000-0000-000000000002',
  '10000000-0000-0000-0000-000000000010', '20000000-0000-0000-0000-000000000010', null, 'add',
  '{"type":"short_text","prompt":"A new version","options":[],"required":true}');
select pg_temp.assert((select step_id <> '20000000-0000-0000-0000-000000000010' from public.opportunity_steps
  where opportunity_id='10000000-0000-0000-0000-000000000010'), 'editing forks listing step identity');
select pg_temp.assert((select count(*) = 0 from public.quiz_questions where step_id='20000000-0000-0000-0000-000000000010'), 'original step untouched');
select pg_temp.assert((select steps->0->'questions'->0->>'prompt' = 'Original prompt' from public.application_snapshots), 'versioning preserves submission');

insert into auth.users(id) values ('00000000-0000-0000-0000-000000000011');
set role authenticated;
set request.jwt.claim.sub = '00000000-0000-0000-0000-000000000011';
insert into public.applications(user_id, opportunity_id) values (auth.uid(), '10000000-0000-0000-0000-000000000010') returning id as draft \gset
begin;
update public.applications set status = 'withdrawn' where id = :'draft';
commit;
begin;
with changed as (update public.applications set status = 'submitted'
  where id = :'draft' and user_id = auth.uid() and status = 'in_progress' returning id)
select pg_temp.assert(count(*) = 0, 'stale submission confirms no transition') from changed;
commit;
reset role;
select pg_temp.assert((select status = 'withdrawn' from public.applications where id = :'draft'), 'withdrawal persists');
select pg_temp.assert(not exists(select from public.application_snapshots where application_id = :'draft'), 'no stale snapshot');
select pg_temp.assert(not exists(select from public.notifications where user_id = auth.uid() and kind = 'application_submitted'), 'no stale notification');
