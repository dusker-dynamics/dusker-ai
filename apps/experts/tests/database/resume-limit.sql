\set ON_ERROR_STOP on
reset role;
create function pg_temp.assert(ok boolean, message text) returns void language plpgsql as $$
begin if ok is distinct from true then raise exception 'Assertion failed: %', message; end if; end;
$$;
select pg_temp.assert((select file_size_limit = 4194304 from storage.buckets where id = 'resumes'),'bucket enforces 4 MiB');
-- Historical files are retained and may still be selected as active.
insert into public.resumes(id,user_id,path,original_name,size_bytes,is_active)
values ('89000000-0000-0000-0000-000000000001','80000000-0000-0000-0000-000000000001',
  '80000000-0000-0000-0000-000000000001/legacy.pdf','legacy.pdf',5242880,false);
set role authenticated;
set request.jwt.claim.role = 'authenticated';
set request.jwt.claim.sub = '80000000-0000-0000-0000-000000000001';
select public.activate_resume('89000000-0000-0000-0000-000000000001');
select public.add_active_resume('80000000-0000-0000-0000-000000000001/boundary.pdf','boundary.pdf',4194304);
do $$ begin
  begin
    perform public.add_active_resume('80000000-0000-0000-0000-000000000001/oversized.pdf','oversized.pdf',4194305);
    raise exception 'Oversized resume accepted';
  exception when raise_exception then
    if sqlerrm <> 'Invalid resume metadata' then raise; end if;
  end;
end $$;
select pg_temp.assert((select original_name = 'boundary.pdf' from public.resumes where user_id = auth.uid() and is_active),'rejected file leaves active resume intact');
reset role;
