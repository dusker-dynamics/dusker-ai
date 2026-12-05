# Experts and Admin: Vercel readiness — 2026-12-05

## Verdict

Both apps build successfully and can proceed to a protected Preview deployment.
Do not treat a successful build or local signup as production sign-off. Resolve
the upload transport mismatch and complete the provider/configuration and staging
checks below before opening production to users.

This is a repository audit, not an inspection of Vercel project settings or a
certification of the deployed Supabase schema. No production settings, database
records, migrations, messages, or deployments were changed by this audit.

## Verified locally

- Experts and Admin: `npm run build --workspace=<name>` and
  `npm run lint --workspace=<name>` pass. Production builds include TypeScript checks.
- Experts: all 11 unit tests pass; shared package includes delivery-worker tests
  in addition to the original nine unit tests.
- Isolated PostgreSQL: migrations 0001–0018 apply, including an OTP migration
  rerun; access boundaries, submission snapshots, OTP, retry leases, concurrent
  publish/review/claims and >1,000-row pagination assertions are covered.
- `npm audit --omit=dev --audit-level=high` reports zero vulnerabilities at audit time.
  This is a registry advisory check, not a full security audit.
- Local secret files are Git-ignored; commit only `.env.example`, never `.env.local`.
- The user confirmed successful real WhatsApp OTP and signup locally. Full deployed
  Experts/Admin browser flows have not been tested by this audit.

## 1. Resolve resume uploads before public production

`apps/experts/app/(user)/profile/actions.ts` receives the complete PDF in a server
action and allows 5 MiB. `apps/experts/next.config.mjs` raises Next's body limit to
6 MB, but this does not raise Vercel's ingress limit.

[Vercel's current function limits](https://vercel.com/docs/functions/limitations#request-body-size)
default to 4.5 MB. Consequently, valid near-limit resumes can fail with HTTP 413
before reaching the action.

Choose and verify one solution:

1. Recommended: browser-to-Supabase uploads using an owner-scoped upload flow,
   followed by server-side object/ownership/type/size validation and atomic resume
   registration. Keep private storage and RLS protections; do not expose a service key.
2. Lower the documented/UI/server limits consistently to a value safely below
   Vercel's cap, allowing multipart overhead (e.g. 4 MiB).
3. If available on your plan: Vercel documents a 20 MiB public-beta opt-in requiring
   Fluid compute, Performance/4 GB memory on Pro/Enterprise, and
   `VERCEL_SUPPORT_LARGE_REQUEST_BODY=1`. Verify eligibility and actual Next/server
   action behavior in Preview; do not assume the beta is enabled.

Test boundary-size PDFs from both profile and application flows after the choice.
An increase to `bodySizeLimit` alone is not a fix.

## 2. Create two Vercel projects from the same repository

| Setting | Experts | Admin |
| --- | --- | --- |
| Root Directory | `apps/experts` | `apps/admin` |
| Framework | Next.js | Next.js |
| Build Command, from the app directory | `npm run build` | `npm run build` |
| Output Directory | Next.js default | Next.js default |
| Site URL | `https://experts.dusker.ai` | Your selected admin HTTPS domain |

- Use a Vercel-supported Node version satisfying root `engines.node >=24`
  (e.g. Node 24.x) and verify the Preview build there. Local checks used Node 26;
  target-runtime validation is still required.
- Preserve workspace-aware installation using the root lockfile. If overriding
  installation, run `npm ci` at the repository root, not a standalone app install.
- Ensure files outside each Root Directory are included: both apps depend on
  `packages/experts-shared` and `packages/ui`.
- Use the app-local build commands above rather than inadvertently building all
  workspaces. This audit did not validate a root Turborepo deployment command or
  change its environment/cache configuration.
- Select a function region near Supabase. Protect Preview deployments and avoid
  giving untrusted PR builds production secrets/data.
- Connect DNS/custom domains; decide admin access protection and monitoring.

## 3. Configure environment variables per Vercel project/environment

Local `.env.local` is not uploaded. Set Preview and Production values separately,
then redeploy after changes. `NEXT_PUBLIC_*` values are embedded at build time.

Both projects:

- `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`: same intended
  Supabase project, preferably staging credentials for Preview.
- `SUPABASE_SERVICE_ROLE_KEY`: server-only, corresponding to that project.
- `NEXT_PUBLIC_SITE_URL`: this project's actual HTTPS origin, never localhost.
- `RESEND_API_KEY`: authorized to send from `noreply@dusker.ai`.
- `LOG_LEVEL`: choose production logging level and a log/alert destination.

Admin additionally requires `CRON_SECRET` (at least 32 random characters) for the
new delivery and retention schedules. See `platform-operations-rollout.md` for
the Vercel Pro/Enterprise requirement or an external-scheduler alternative on Hobby.

Experts only:

- `WHATSAPP_ACCESS_TOKEN`: production-appropriate system-user credential with
  access to the selected sender/account; monitor expiry and revocation.
- `WHATSAPP_PHONE_NUMBER_ID`, `WHATSAPP_BUSINESS_ACCOUNT_ID`: matching account
  containing the approved Authentication template.
- `WHATSAPP_OTP_TEMPLATE_NAME=duskerexpertsotp` and the exact language code (`en`
  for the currently selected English template; confirm for the production account).
- `WHATSAPP_OTP_SECRET`: separate stable random secret, at least 32 characters.
- `WHATSAPP_WEBHOOK_VERIFY_TOKEN`: separate random handshake secret.
- `META_APP_SECRET`: the app secret, not an access token.
- `EMAIL_VERIFICATION_SECRET`: recommended dedicated email-link signing secret;
  code otherwise falls back to the service-role key.

Do not put any server secret under `NEXT_PUBLIC_`. Do not populate legacy Twilio
variables to enable phone verification; the current implementation uses WhatsApp.

## 4. Finish external service setup

- Supabase: verify all migrations through `0018_database_pagination.sql` are applied in
  the target environment, including both OTP RPCs and their service-only grants.
  Do not blindly rerun historical migrations against an existing live database.
- Validate legacy owner-path constraints after the inspection/repair steps in
  `platform-access-rollout.md`. Verify private resume storage and bucket limits.
- Set Supabase Auth Site URL and exact redirect allowlist entries for Experts and
  Admin callback routes (`/api/auth/callback`), password recovery, and your chosen
  Preview strategy. Verify Google provider configuration if offered in the UI.
- Decide email confirmation policy deliberately: the current Experts flow is
  designed for Supabase confirmation off plus platform-owned, non-blocking email
  verification. Align provider configuration and test either chosen flow.
- Configure Supabase Auth SMTP separately for provider-generated recovery/auth
  emails. Setting `RESEND_API_KEY` only configures app-owned transactional email.
- Verify the Resend `dusker.ai` sender domain/DNS and delivery to real recipients.
- Replace any Meta test sender still in use before public rollout; confirm sender
  registration, billing, messaging limits, template approval and applicable Meta
  publication requirements.
- Change Meta's callback from the temporary tunnel to
  `https://experts.dusker.ai/api/webhooks/whatsapp`; verify it, subscribe to
  `messages`, and subscribe the app to the matching WhatsApp Business Account.
- The webhook authenticates and acknowledges events but does not persist delivery
  receipts. Successful API acceptance is not proof of recipient delivery.

## 5. Admin security and operations

- Provision approved administrators by verified Auth user UUID using
  `apps/admin/README.md`. `ADMIN_EMAILS` does not grant privileges.
- Decide and implement/enforce the admin MFA policy before public exposure;
  current active-admin role checks do not enforce a second factor.
- Confirm anonymous, normal-user, banned-user and cross-owner requests cannot
  invoke privileged actions or retrieve private resumes. Proxy redirects alone
  are not an authorization boundary; retain action/route/database guards.
- Set up Supabase backups/restore testing, provider-error monitoring, log privacy,
  and a recovery procedure for interrupted account-deletion jobs.
- Enable the configured hourly retention cleanup and five-minute email worker,
  verify their bearer authorization and monitor queue age/terminal failures.
- Existing per-account/recipient OTP throttles are not a complete public abuse
  defense. Configure signup/auth rate limits and bot protection/cost alerts.

## 6. Known follow-up code risks

These are not compile failures. Prioritize based on launch size and reliability
requirements; they remain open rather than being silently treated as fixed.

- Publish/review/rejection transactions, durable email retries, primary list
  pagination and retention schedules are now implemented; apply 0017–0018 and
  complete the operational rollout rather than treating committed code as a
  configured production scheduler. Retry windows and terminal failures are bounded.
- Admin deletion cleanup is resumable but runs inside the request, with no
  exclusive retry-worker admission; test interruption and concurrent retries.
  Large accounts may require a bounded background worker.
- Explore/Home, private user search, earnings aggregation and incomplete-deletion
  queues now use database-side pages/counts. Continue load-testing deep offsets
  and per-profile detail/editor collections; these are not unlimited export APIs.
- Historical submitted answers/listing/question snapshots exist, but resume-file
  retention after replacement/deletion still needs a defined product policy.
- OTP provider failures return a generic user message; current send logs do not
  include sanitized Meta error codes. Add safe diagnostics/alerts without logging
  access tokens, codes, raw message bodies or contact data.
- Admin has build/lint coverage and shared/SQL assertions, but no app-specific
  automated browser suite. Add authenticated end-to-end coverage.

## 7. Staging sign-off checklist

- [ ] Anonymous listings/details and search/pagination work without exposing quizzes.
- [ ] Signup/login/logout, Google OAuth, email verification/change and password reset
  work on deployed HTTPS origins, not just localhost.
- [ ] WhatsApp send/resend/check works; wrong/expired/used codes fail, and changing
  numbers/accounts cannot reuse another challenge.
- [ ] Profile/onboarding survives refresh and resumes are private; uploads work at
  the chosen size limit and across users/admins.
- [ ] Admin creates, edits, publishes/closes opportunities and versions questions.
- [ ] Expert starts/completes/submits; duplicate submits do not duplicate evidence
  or notifications; admin sees the immutable submitted answers.
- [ ] Review decisions reach the correct user through UI/email; concurrent decisions
  are handled intentionally.
- [ ] Ban/unban restricts existing sessions and new sign-ins as intended.
- [ ] Account deletion cleans owned storage, handles interruption/retry and leaves
  no unintended objects or personal data in operational records.
- [ ] Earnings/referrals/audit work with realistic data volume and access boundaries.
- [ ] Provider outage/error/413/timeout cases have clear UI and actionable alerts.

See `platform-access-rollout.md` and `platform-workflow-rollout.md` for migration
ordering and earlier rollout limitations. The older `docs/expert-platform/PHASES.md`
is historical scaffolding status, not evidence that production sign-off is complete.
