# Reliable delivery, publishing, pagination and cleanup — 2026-12-05

## Deployment order

1. Back up the target database and apply migrations through 0016 first.
2. Apply `0017_delivery_outbox.sql`, then `0018_database_pagination.sql`, in staging.
   Each new migration has its own transaction. Do not rerun old migrations blindly.
3. Deploy Experts and Admin together. Quiesce publish/review/rejection writes
   during the transition: old code sends its own notifications and is not safe to
   run alongside the new transactional RPC path for those operations.
4. Set `RESEND_API_KEY` in both apps to credentials for the same Resend account.
   Both apps must use the same Supabase environment. Experts attempts its own
   transactional emails immediately; Admin's worker drains the shared queue.
5. Set a new server-only `CRON_SECRET` (at least 32 characters) on **Admin**.
   Generate it with `openssl rand -hex 32`. Do not expose it to clients.
6. Deploy Admin to a stable public HTTPS origin. Enable Supabase Cron, pg_net and
   Vault. Configure Vault and run the installer described below. The checked-in
   Vercel cron entries have been removed; no Vercel paid cron plan is required.
7. Verify authenticated scheduled calls and provider delivery in staging before
   enabling public production writes. No live database or provider changes are
   made merely by committing these files.

## Scheduled endpoints

| Admin path | Included schedule (UTC) | Behavior |
| --- | --- | --- |
| `/api/cron/deliveries` | Every 5 minutes | Claims and processes up to 20 due emails |
| `/api/cron/cleanup` | Hourly, at minute 15 | Bounded retention cleanup, up to 5,000 rows per category |

Both HTTP routes require `Authorization: Bearer <CRON_SECRET>`, fail closed when the secret is
missing/too short, and bypass session middleware only to perform their own bearer
authorization. Supabase's dispatcher adds the secret from Vault. The cleanup job
runs SQL directly rather than calling the cleanup HTTP route.
Provider keys are still required separately. Unconfigured delivery or lost leases
return 503; individual provider failures are durably rescheduled and counted in the
successful worker response/log. Monitor queue depth and terminal failures too.

**Selected scheduler:** Supabase Cron, available on Free. Jobs must be installed
explicitly, only in the intended environment. Do not also configure Vercel cron
for these routes. The schedules are tied to a Supabase project, not a Vercel
Preview/Production label; the Vault origin determines which deployment is called.

Protect the Admin domain, but ensure any extra Vercel Deployment Protection or
external gateway also permits the authorized scheduler. Never make the routes
anonymous to work around protection.

### Enable Supabase Free scheduling

[Supabase Cron](https://supabase.com/docs/guides/cron) (`pg_cron`) is available on
Free and is not limited to Vercel Hobby's daily frequency. No Supabase cron jobs
are installed by migrations 0017–0019. The Vercel schedules have been removed;
finish these operator steps to install the replacement:

1. Deploy Admin and set its `CRON_SECRET` (32+ characters) and `RESEND_API_KEY`.
2. Supabase Dashboard → Integrations → Cron: enable it. Enable `pg_net` under
   Database → Extensions, and ensure Vault is enabled/available.
3. In Supabase Vault create two named secrets using the dashboard (not committed SQL):
   - `dusker_admin_origin`: deployed Admin origin, e.g. `https://admin.example.com`.
     No path, localhost or temporary development origin.
   - `dusker_admin_cron_secret`: the exact value of Admin's `CRON_SECRET`.
4. Run the entire `apps/experts/supabase/operations/enable-cron.sql` as the trusted
   postgres operator in Supabase SQL Editor. It validates both secrets first,
   creates private dispatcher/cleanup functions and upserts two named jobs in one
   transaction. Rerunning it does not duplicate jobs or send an immediate email.
5. Confirm `dusker-delivery-retries` and `dusker-retention-cleanup` appear active
   in Cron. The jobs start on their next scheduled tick. The installer requires
   a reachable deployed origin; it intentionally refuses localhost configuration.
6. Check Cron history and HTTP responses. To correlate requests without printing
   headers/secrets, use trusted SQL:

```sql
select d.request_id, d.dispatched_at, r.status_code, r.timed_out, r.error_msg
from dusker_ops.delivery_dispatches d
left join net._http_response r on r.id = d.request_id
order by d.dispatched_at desc limit 20;
```

`pg_net` keeps responses temporarily, so inspect promptly. SQL cron success means
dispatch succeeded, not that the HTTP worker returned 200. Alert on non-200/missing
responses and pending email age. To pause both jobs, run
`apps/experts/supabase/operations/disable-cron.sql`; it preserves history/secrets.

- Hourly cleanup can run `select public.cleanup_platform_data(5000);` directly
  from a trusted database cron job, without an HTTP request.
- Every five minutes, Cron + `pg_net` can invoke the deployed Admin
  `/api/cron/deliveries` HTTPS endpoint. Supply the same `CRON_SECRET` as a bearer
  header and store it in Supabase Vault, not plaintext in a committed cron SQL
  string. This worker still executes on Vercel; Supabase provides the timer.
- Enable the extensions/integration and confirm HTTP responses, not just pg_cron
  SQL success (`pg_net` dispatch is asynchronous). Ensure deployment protection
  permits the authenticated call, and monitor failed requests and queue age.
- Free-plan resources/quotas and possible inactivity pausing still apply; a paused
  project cannot run its jobs. Scheduling does not remove email/provider costs.

This installer is committed configuration, not proof that a live installation has
run. The coding agent needs a trusted SQL connection or the operator must run it
in SQL Editor. Unit/SQL tests use extension test doubles; verify real pg_net/cron
behavior in staging. Vault protects storage at rest, but privileged pg_net admins
can inspect queued request headers; restrict access to extension schemas.

## Delivery semantics

- Review and deletion-rejection RPCs commit the state change, in-app notification,
  audit event and email outbox admission in one database transaction. A failed
  insert rolls the decision back; a provider outage does not undo a saved decision.
- Repeating the same decision is a no-op. Conflicting review decisions are
  serialized and compared against the status read by the caller.
- App-owned Experts emails (including verification links) enqueue first and
  attempt immediately. Unavailable providers leave durable pending work. Email
  verification admission has a serialized 60-second cooldown even during outages.
  Supabase Auth's own SMTP/recovery messages are not handled by this queue.
- Workers claim with `FOR UPDATE SKIP LOCKED`, a 90-second lease and a fresh lease
  token. Acknowledgements compare the token; dead processes can be reclaimed.
  Decision emails in the same application stream cannot overtake pending earlier
  decisions. A terminal failure unblocks the next decision.
- Before contacting Resend, a lease-checked RPC freezes the recipient, so an Auth
  email change does not alter an already attempted provider request. Payloads and
  the `delivery/<job UUID>` idempotency key remain stable across retries.
- Retries back off from 60 seconds to a maximum of one hour; eight claims is the
  maximum, including reclaimed crashed attempts. Jobs older than 23 hours become
  terminal failures, staying inside [Resend's 24-hour idempotency window](https://resend.com/docs/dashboard/emails/idempotency-keys).
  This is bounded at-least-once execution with provider deduplication, not a claim
  of unlimited exactly-once delivery. `sent` means accepted by Resend, not delivered
  to the recipient's inbox. No delivery-receipt processing was added.
- Only service-role server code can see or operate on outbox payloads. Deleting a
  profile cascades its queued mail. Successful jobs drop message content (including
  verification tokens); only recipient metadata remains until retention cleanup.
  Do not print payloads in logs, support tickets or public monitoring.
- Missing provider credentials leave jobs pending; configure the worker's key
  before opening signup. An Admin worker is required even when Experts is deployed
  separately. Application decision emails now arrive asynchronously (normally
  within one five-minute schedule interval, subject to backlog/provider retries).

## Publishing policy

Publishing is a row-locked transaction, including audit and a database-side
`INSERT SELECT` to every active opted-in recipient. There is no PostgREST 1,000-row
recipient cap and no partially committed fan-out. Failed transactions can be
retried by repeating the publish action.

Each opportunity is announced **once for its lifetime**, not once per publish
button click. Close/reopen/draft/publish cycles do not send another announcement.
Migration 0017 marks previously published opportunities as already announced to
avoid replaying legacy announcements. If the product later needs an explicit
reannouncement feature, implement a separate campaign/version rather than deleting
markers or bypassing the RPC. Very large recipient populations may eventually
need a batched transactional campaign worker instead of a single SQL fan-out.

## Pagination and scale changes

- Experts Explore eligibility, saved state, step progress, filters, counts, sorting
  and page slicing run in PostgreSQL with the current user's RLS context. No global
  steps/completions/eligible-ID lists are assembled in JavaScript.
- Home has independent active-application, past-application and saved-list pages;
  counts/filtering precede slicing. Links preserve the other list positions.
- The full notification history is paginated, with an unread count over the entire
  account rather than just the current page; the bell remains a recent-items list.
- Admin user search joins private Auth email/name/phone in a service-only RPC;
  exact counts and application counts are computed before database pagination.
  It no longer scans only the first 1,000 Auth users or 500 name hits.
- Earnings totals use SQL aggregation, not a capped collection fetch. Existing
  administrative lists have deterministic ID tie-breakers. Opportunity step counts
  use embedded counts; audit enrichment only reads the page's administrator IDs.
- Incomplete account-deletion operations are paginated; the latest 25 completed
  operations remain an intentionally bounded recent-history panel.
- The new browse RPCs return one JSON page (24 rows; saved-list pages 6 rows), not
  an unbounded RPC set that PostgREST can truncate. Keep these limits aligned with
  the UI/shared page-size constants when changing them.
- These fixes target user-facing list/count paths. Deep offsets still cost work;
  use query plans/load testing and add keyset navigation/search indexes if scale
  requires it. Per-profile detail/editor collections are not an unlimited export
  API. This change does not add a bulk export of every historical record.

## Retention and monitoring

Cleanup deletes only expired OTP challenges older than one day, OTP rate history
older than seven days, sent outbox rows older than seven days, and failed outbox
rows older than 30 days. It also marks abandoned expired deliveries as failed.
Active throttle history, in-app notifications, provider email logs, publish markers,
audit data, and account-deletion records are **not** purged automatically.

Cleanup uses bounded batches and skips locked rows. Watch the reported counts;
repeated full 5,000-row batches mean the schedule/capacity needs increasing. There
is no automatic user deletion or broad storage cleanup in these scheduled routes.

Use trusted SQL for aggregate monitoring (no message payloads):

```sql
select status, count(*), min(created_at) as oldest
from public.delivery_outbox group by status;

select id, kind, attempts, last_error, created_at, finished_at
from public.delivery_outbox where status = 'failed'
order by finished_at desc limit 50;
```

Alert on old pending rows, expired processing leases, terminal failures, cron 401/
503 responses and missing scheduled invocations. Fix provider configuration before
draining a backlog. Do not blindly reset/requeue failed jobs with a new ID: a crash
may have happened after provider acceptance, and deduplication is time-bounded.
After 23 hours or exhaustion, inspect the provider result and make an explicit
operator decision about any new message. No unsafe automatic dead-letter replay
endpoint is exposed.

## Verification

Run Experts/shared tests and `npm run test:database --workspace=experts`.
The isolated SQL suite uses 1,105 users/listings/ledger rows and covers deep pages,
private-email search, per-user isolation, step/eligibility filters, repeat/reopen
publishing, transactional decisions, lease reclaim/CAS, backoff, retry exhaustion,
provider-window expiry and bounded cleanup. Separate overlapping DB sessions test
publish/review idempotency and exclusive worker claims. Unit tests mock Resend and
check authorization, HTML escaping, provider keys, failures and acknowledgements.

Before production, still exercise real PostgREST RPC serialization, RLS, cron
headers/protection, provider idempotency and HTML email rendering in staging. SQL
fixtures do not emulate GoTrue/Resend/Vercel, and no real email is sent by tests.
