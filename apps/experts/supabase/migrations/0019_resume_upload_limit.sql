-- Lower new uploads/registration to 4 MiB without deleting historical files.
begin;
update storage.buckets set file_size_limit = 4194304,
  allowed_mime_types = array['application/pdf'] where id = 'resumes';

create or replace function public.add_active_resume(file_path text, file_name text, file_size bigint) returns public.resumes
language plpgsql security definer set search_path = '' as $$
declare selected public.resumes;
begin
  perform 1 from public.profiles where id = auth.uid() and status = 'active' for update;
  if not found then raise exception 'Active account required'; end if;
  if file_size is null or file_size <= 0 or file_size > 4194304
    or file_name is null or length(file_name) = 0 then raise exception 'Invalid resume metadata'; end if;
  insert into public.resumes(user_id, path, original_name, size_bytes, is_active)
    values (auth.uid(), file_path, file_name, file_size, false) returning * into selected;
  return public.activate_resume(selected.id);
end;
$$;
revoke all on function public.add_active_resume(text,text,bigint) from public,anon;
grant execute on function public.add_active_resume(text,text,bigint) to authenticated;
notify pgrst, 'reload schema';
commit;
