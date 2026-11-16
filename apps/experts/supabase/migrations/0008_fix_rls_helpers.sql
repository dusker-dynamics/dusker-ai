-- 0008_fix_rls_helpers.sql
-- is_active()/is_admin() were SECURITY INVOKER while querying public.profiles,
-- whose own policies call is_admin() again: every policy evaluation re-entered
-- RLS on profiles, and Postgres aborted with "stack depth limit exceeded"
-- (SQLSTATE 54001) on any INSERT/UPDATE whose WITH CHECK had to evaluate the
-- helper — e.g. the location_details upsert at onboarding step 3.
-- Own-row SELECTs only escaped because the profiles policy's
-- `id = auth.uid() or ...` arm short-circuited before the helper ran.
--
-- SECURITY DEFINER runs the function as the table owner and skips RLS on
-- profiles, breaking the cycle. Both bodies are fully qualified (auth.uid(),
-- public.profiles), so search_path is pinned to ''.

create or replace function public.is_active()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce((
    select true from public.profiles
    where id = auth.uid() and status = 'active'
  ), false);
$$;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce((
    select true from public.profiles
    where id = auth.uid() and role = 'admin'
  ), false);
$$;
