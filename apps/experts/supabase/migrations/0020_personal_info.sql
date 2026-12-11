create or replace function public.update_personal_info(
  p_user_id uuid, p_full_name text, p_phone text, p_linkedin_url text, p_linkedin_no_account boolean
) returns boolean language plpgsql security invoker set search_path = public, pg_temp as $$
begin
  update public.profiles set
    full_name = p_full_name,
    phone_verified_at = case when phone is not distinct from p_phone then phone_verified_at else null end,
    phone = p_phone,
    linkedin_url = p_linkedin_url,
    linkedin_no_account = p_linkedin_no_account
  where id = p_user_id and status = 'active';
  return found;
end;
$$;
revoke all on function public.update_personal_info(uuid,text,text,text,boolean) from public, anon, authenticated;
grant execute on function public.update_personal_info(uuid,text,text,text,boolean) to service_role;
notify pgrst, 'reload schema';
