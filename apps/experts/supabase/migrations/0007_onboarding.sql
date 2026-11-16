-- 0007_onboarding.sql
-- Three-step onboarding (profile basics -> phone -> work authorization)
-- plus the platform-owned email verification flag.

-- Onboarding state lives on profiles so middleware can gate without
-- extra queries: 1 = profile basics, 2 = phone, 3 = work authorization.
-- `onboarding_completed_at` is the authoritative "done" marker.
alter table public.profiles
  add column email_verified_at timestamptz,
  add column onboarding_step smallint not null default 1
    check (onboarding_step between 1 and 3),
  add column onboarding_completed_at timestamptz,
  add column has_no_resume boolean not null default false;

-- "No LinkedIn" already exists; this mirrors it for resumes (step 1 lets
-- candidates continue without uploading one).
comment on column public.profiles.has_no_resume is
  'Set when the candidate confirms they have no resume at onboarding step 1.';

-- Digital signature captured with the work-authorization attestation.
alter table public.location_details
  add column signature_name text not null default '',
  add column signature_signed_at timestamptz;

-- Users may drive onboarding progress + the no-resume flag themselves.
-- email_verified_at is intentionally NOT updatable by users: it is
-- stamped only by the verification link route and the OAuth callback,
-- both of which run with the service-role key.
-- Carry forward the full 0001 grant list (a new grant replaces privileges).
revoke update on public.profiles from authenticated;
grant update (full_name, avatar_path, phone, phone_verified_at,
              linkedin_url, linkedin_no_account, linkedin_verified_at, summary,
              onboarding_step, onboarding_completed_at, has_no_resume)
  on public.profiles to authenticated;
