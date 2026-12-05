-- Return a single page plus exact totals as JSON: no PostgREST row-cap truncation.
begin;
create function public.browse_member_opportunities(p_filters jsonb default '{}')
returns jsonb language sql stable security invoker set search_path = '' as $$
  with context as (
    select coalesce((select case when physical_same then country else physical_country end
      from public.location_details where user_id = auth.uid()),'') as country
  ), candidates as (
    select o.id,o.slug,o.title,o.type,o.currency,o.pay_min,o.pay_max,o.pay_unit,
      o.contract_label,o.location_label,o.country_gating,o.status,o.published_at,o.created_at,o.description_md,
      (select count(*) from public.opportunity_steps s where s.opportunity_id = o.id) as steps_total,
      (select count(*) from public.opportunity_steps s join public.user_step_completions c on c.step_id = s.step_id
        and c.user_id = auth.uid() where s.opportunity_id = o.id) as steps_completed,
      exists(select 1 from public.saved_opportunities s where s.user_id = auth.uid() and s.opportunity_id = o.id) as is_saved
    from public.opportunities o cross join context ctx
    where o.status = 'published' and public.is_active()
      and (coalesce(p_filters->>'tab','all') = 'all' or o.type = p_filters->>'tab')
      and (coalesce(p_filters->>'query','') = '' or strpos(lower(o.title || ' ' || o.location_label),lower(p_filters->>'query')) > 0)
      and (p_filters->>'payMin' is null or o.pay_min >= (p_filters->>'payMin')::numeric)
      and ((p_filters->>'payMin' is null and coalesce(p_filters->>'sort','recent') <> 'pay_desc')
        or (o.currency = coalesce(p_filters->>'currency','USD') and o.pay_unit = coalesce(p_filters->>'payUnit','hour')))
      and (coalesce(p_filters->>'domain','') = '' or strpos(lower(o.description_md),lower(p_filters->>'domain')) > 0)
      and (coalesce(p_filters->>'workArrangement','') = '' or strpos(lower(o.location_label),lower(p_filters->>'workArrangement')) > 0)
      and (coalesce((p_filters->>'eligibleOnly')::boolean,false) = false or cardinality(o.country_gating) = 0
        or (ctx.country <> '' and ctx.country = any(o.country_gating)))
  ), filtered as (
    select * from candidates where not coalesce((p_filters->>'stepsRemaining')::boolean,false) or steps_total > steps_completed
  ), page as (
    select * from filtered order by
      case when p_filters->>'sort' = 'pay_desc' then pay_max end desc nulls last,
      case when coalesce(p_filters->>'sort','recent') <> 'pay_desc' then published_at end desc nulls last,
      id desc
    limit 24 offset ((least(greatest(coalesce((p_filters->>'page')::integer,1),1),10000) - 1) * 24)
  ) select jsonb_build_object('items',coalesce((select jsonb_agg(to_jsonb(page)) from page),'[]'::jsonb),
    'total',(select count(*) from filtered));
$$;
revoke all on function public.browse_member_opportunities(jsonb) from public,anon;
grant execute on function public.browse_member_opportunities(jsonb) to authenticated;

create function public.search_admin_users(p_search text default '', p_status text default 'all', p_page integer default 1)
returns jsonb language sql stable security definer set search_path = '' as $$
  with filtered as (
    select p.id,p.full_name,coalesce(u.email,'') as email,p.status,p.role,p.phone,p.phone_verified_at,p.created_at
    from public.profiles p join auth.users u on u.id = p.id
    where (coalesce(p_status,'all') = 'all' or p.status = p_status)
      and (coalesce(p_search,'') = '' or strpos(lower(p.full_name || ' ' || coalesce(p.phone,'') || ' ' || coalesce(u.email,'')),lower(left(p_search,100))) > 0)
  ), page as (
    select f.*,(select count(*) from public.applications a where a.user_id = f.id) as applications_count
    from filtered f order by f.created_at desc,f.id desc
    limit 24 offset ((least(greatest(coalesce(p_page,1),1),100000) - 1) * 24)
  ) select jsonb_build_object('items',coalesce((select jsonb_agg(to_jsonb(page)) from page),'[]'::jsonb),
    'total',(select count(*) from filtered));
$$;

create function public.admin_earnings_totals()
returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object(
    'recordedUsd',coalesce(sum(amount) filter(where currency = 'USD' and status = 'recorded'),0),
    'paidUsd',coalesce(sum(amount) filter(where currency = 'USD' and status = 'paid'),0),
    'recordedInr',coalesce(sum(amount) filter(where currency = 'INR' and status = 'recorded'),0),
    'paidInr',coalesce(sum(amount) filter(where currency = 'INR' and status = 'paid'),0),
    'recorded',coalesce(sum(amount) filter(where status = 'recorded'),0),
    'paid',coalesce(sum(amount) filter(where status = 'paid'),0)
  ) from public.earnings_records;
$$;
revoke all on function public.search_admin_users(text,text,integer), public.admin_earnings_totals() from public,anon,authenticated;
grant execute on function public.search_admin_users(text,text,integer), public.admin_earnings_totals() to service_role;
create index profiles_created_page_idx on public.profiles(created_at desc,id desc);
create index opportunities_published_page_idx on public.opportunities(published_at desc,id desc) where status = 'published';

create function public.member_application_page(p_group text default 'active', p_page integer default 1)
returns jsonb language sql stable security invoker set search_path = '' as $$
  with filtered as (
    select a.* from public.applications a where a.user_id = auth.uid() and public.is_active()
      and ((p_group = 'active' and a.status in ('in_progress','submitted','in_review'))
        or (p_group = 'past' and a.status in ('accepted','rejected','withdrawn')))
  ), page as (
    select a.id,a.status,a.started_at,a.submitted_at,a.updated_at,a.review_note,
      (select jsonb_build_object('id',o.id,'slug',o.slug,'title',o.title,'status',o.status,'type',o.type,
        'currency',o.currency,'pay_min',o.pay_min,'pay_max',o.pay_max,'pay_unit',o.pay_unit,'location_label',o.location_label)
        from public.opportunities o where o.id = a.opportunity_id) as opportunity,
      (select count(*) from public.opportunity_steps s where s.opportunity_id = a.opportunity_id) as steps_total,
      (select count(*) from public.opportunity_steps s join public.user_step_completions c on c.step_id = s.step_id
        and c.user_id = auth.uid() where s.opportunity_id = a.opportunity_id) as steps_completed
    from filtered a order by a.updated_at desc,a.id desc
    limit 24 offset ((least(greatest(coalesce(p_page,1),1),100000) - 1) * 24)
  ) select jsonb_build_object('items',coalesce((select jsonb_agg(to_jsonb(page)) from page),'[]'::jsonb),
    'total',(select count(*) from filtered));
$$;

create function public.member_saved_page(p_page integer default 1)
returns jsonb language sql stable security invoker set search_path = '' as $$
  with filtered as (
    select o.id,o.slug,o.title,o.type,o.currency,o.pay_min,o.pay_max,o.pay_unit,o.contract_label,o.location_label,
      o.country_gating,o.status,o.published_at,o.created_at,o.description_md,
      0 as steps_total,0 as steps_completed,true as is_saved,s.saved_at
    from public.saved_opportunities s join public.opportunities o on o.id = s.opportunity_id
    where s.user_id = auth.uid() and o.status = 'published' and public.is_active()
  ), page as (
    select * from filtered order by saved_at desc,id desc
    limit 6 offset ((least(greatest(coalesce(p_page,1),1),100000) - 1) * 6)
  ) select jsonb_build_object('items',coalesce((select jsonb_agg(to_jsonb(page) - 'saved_at') from page),'[]'::jsonb),
    'total',(select count(*) from filtered));
$$;
revoke all on function public.member_application_page(text,integer), public.member_saved_page(integer) from public,anon;
grant execute on function public.member_application_page(text,integer), public.member_saved_page(integer) to authenticated;
notify pgrst, 'reload schema';
commit;
