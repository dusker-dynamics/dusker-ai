-- Forward-only repair: table REVOKE does not revoke earlier column grants.
-- Apply after 0009. No accounts are promoted or modified by this migration.
begin;

revoke update on public.profiles from public, anon, authenticated;
do $$
declare
  columns text;
begin
  select string_agg(quote_ident(attname), ', ' order by attnum) into columns
  from pg_attribute
  where attrelid = 'public.profiles'::regclass
    and attnum > 0 and not attisdropped;
  execute format('revoke update (%s) on public.profiles from public, anon, authenticated', columns);
end;
$$;
grant update (full_name, avatar_path, linkedin_url, linkedin_no_account, summary, has_no_resume)
  on public.profiles to authenticated;

create or replace function public.is_admin()
returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin' and status = 'active'
  );
$$;

-- Restrictive policies intersect existing owner policies instead of granting
-- new access. Existing tokens cannot continue sensitive writes after a ban.
create policy "profiles_require_active_update"
  on public.profiles as restrictive for update to authenticated
  using (public.is_active()) with check (public.is_active());
create policy "applications_require_active_insert"
  on public.applications as restrictive for insert to authenticated
  with check (public.is_active());
create policy "applications_require_active_update"
  on public.applications as restrictive for update to authenticated
  using (public.is_active()) with check (public.is_active());

create policy "user_storage_require_active_insert"
  on storage.objects as restrictive for insert to authenticated
  with check (bucket_id not in ('resumes', 'avatars') or public.is_active());
create policy "user_storage_require_active_update"
  on storage.objects as restrictive for update to authenticated
  using (bucket_id not in ('resumes', 'avatars') or public.is_active())
  with check (bucket_id not in ('resumes', 'avatars') or public.is_active());
create policy "user_storage_require_active_delete"
  on storage.objects as restrictive for delete to authenticated
  using (bucket_id not in ('resumes', 'avatars') or public.is_active());

-- Metadata later consumed by privileged signing/cleanup must stay within the
-- owner's namespace. NOT VALID preserves legacy rows for operator inspection
-- while enforcing the constraint for every new/updated row.
create function public.is_owned_storage_path(owner_id uuid, object_path text)
returns boolean
language sql immutable strict set search_path = ''
as $$
  select starts_with(object_path, owner_id::text || '/')
    and object_path !~ '[[:cntrl:][:space:]%?#\\]'
    and not (string_to_array(object_path, '/') && array['', '.', '..']);
$$;

alter table public.resumes add constraint resumes_owner_path
  check (public.is_owned_storage_path(user_id, path)) not valid;
alter table public.profiles add constraint profiles_owner_avatar_path
  check (avatar_path is null or public.is_owned_storage_path(id, avatar_path)) not valid;

commit;
