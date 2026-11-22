# Platform access repair: rollout and verification

Implementation slice: `0010_access_boundaries.sql` and the corresponding app
guards. No production database changes were made during implementation.

## Changes

- Login in both apps no longer promotes accounts from `ADMIN_EMAILS`. Existing
  admin roles remain intact. Trusted user-ID provisioning is documented in
  `apps/admin/README.md`; decide MFA enforcement separately.
- All admin action entry points and resume signing require an active admin.
- Service-role signing/cleanup rejects metadata paths outside the owner's
  namespace. The unused unguarded experts service-role signing helper is removed.
- Ban/unban uses Auth `updateUserById` with `ban_duration`, not a UUID passed to
  session-token `signOut`. Existing JWT access is constrained by profile/RLS
  checks; this does not claim that already-issued JWTs have been destroyed.
- Migration 0010 explicitly revokes previous profile column-level grants,
  restricts sensitive banned-user writes, and makes `is_admin()` active-only.
- Owner-path constraints enforce new/updated metadata; they are initially
  `NOT VALID` to allow inspection of legacy records.

## Deployment sequence

1. Verify existing authorized administrators by user ID and provision any missing
   intended administrators using the documented trusted procedure. Remove
   `ADMIN_EMAILS` from deployment configuration; it is no longer read.
2. Review and apply migration 0010 after 0001–0009 in a staging Supabase project.
3. Deploy both app builds containing active-account and storage-path guards.
4. Exercise staging Auth, Storage, and PostgREST using actual anonymous, active,
   banned, and admin sessions. In particular verify ban/refresh and unban flows;
   local PostgreSQL tests do not simulate the Auth provider.
5. Inspect legacy paths below. Repair only after confirming actual ownership;
   never delete an unrelated user's object to resolve a bad metadata row.
6. Validate constraints after repairs, then follow the normal approved production
   migration/deployment process. Do not revert to email-based promotion.

```sql
select id, user_id from public.resumes
where not public.is_owned_storage_path(user_id, path);

select id from public.profiles
where avatar_path is not null
  and not public.is_owned_storage_path(id, avatar_path);

-- After inspection/repair:
alter table public.resumes validate constraint resumes_owner_path;
alter table public.profiles validate constraint profiles_owner_avatar_path;

select column_name,
  has_column_privilege('authenticated', 'public.profiles', column_name, 'UPDATE') as editable
from information_schema.columns
where table_schema = 'public' and table_name = 'profiles';
```

Only `full_name`, `avatar_path`, `linkedin_url`, `linkedin_no_account`, `summary`,
and `has_no_resume` should be client-editable. Server-role verification and
onboarding actions retain their intended authority.

## Reproducible local tests

```sh
npm test --workspace=@repo/experts-shared
npm test --workspace=experts
npm run test:database --workspace=experts
```

Database tests require Docker and an already available `postgres:17` image.
They create a uniquely named disposable container with no network, published
ports, host database URL, or persistent volume, then remove it in `finally`.
All repository migrations run in order against minimal Supabase-compatible SQL
interfaces. Assertions cover effective grants, forbidden profile verification,
active/banned admin RLS, cross-owner metadata/storage paths, and banned writes.
These are real PostgreSQL tests, **not** a full Supabase/PostgREST integration.

## Still tracked in the main plan

Narrow public screening projections, transactional application submission,
immutable evidence, full service error-state cleanup, and durable deletion jobs
remain separate follow-up work. Do not mark Phase 1 or platform security as
fully complete based solely on this slice.
