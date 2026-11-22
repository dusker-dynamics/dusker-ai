-- Serialize resume mutations per owner, validate the target before deactivation.
create function public.activate_resume(target_id uuid) returns public.resumes
language plpgsql security definer set search_path = '' as $$
declare selected public.resumes;
begin
  perform 1 from public.profiles where id = auth.uid() and status = 'active' for update;
  if not found then raise exception 'Active account required'; end if;
  select * into selected from public.resumes where id = target_id and user_id = auth.uid() for update;
  if not found then raise exception 'Resume not found'; end if;
  update public.resumes set is_active = false where user_id = auth.uid() and is_active and id <> target_id;
  update public.resumes set is_active = true where id = target_id returning * into selected;
  return selected;
end;
$$;
revoke all on function public.activate_resume(uuid) from public, anon;
grant execute on function public.activate_resume(uuid) to authenticated;

create function public.add_active_resume(file_path text, file_name text, file_size bigint) returns public.resumes
language plpgsql security definer set search_path = '' as $$
declare selected public.resumes;
begin
  perform 1 from public.profiles where id = auth.uid() and status = 'active' for update;
  if not found then raise exception 'Active account required'; end if;
  if file_size <= 0 or file_size > 5242880 or length(file_name) = 0 then raise exception 'Invalid resume metadata'; end if;
  -- Existing owner-path CHECK constraint also applies to this insert.
  insert into public.resumes(user_id, path, original_name, size_bytes, is_active)
    values (auth.uid(), file_path, file_name, file_size, false) returning * into selected;
  return public.activate_resume(selected.id);
end;
$$;
revoke all on function public.add_active_resume(text, text, bigint) from public, anon;
grant execute on function public.add_active_resume(text, text, bigint) to authenticated;
