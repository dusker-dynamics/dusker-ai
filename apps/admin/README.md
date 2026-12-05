# Dusker Admin (`apps/admin`)

Internal console for the Dusker Experts marketplace: opportunity authoring,
application review, user management, earnings/referral ledgers, deletion
requests, and the audit log.

## Access

- Same Supabase auth as the user app. Privileged actions and routes require
  both `profiles.role === 'admin'` and `profiles.status === 'active'`, independent
  of the proxy's navigation gate.
- Login never promotes an account based on its email. Existing provisioned
  administrators retain access; `ADMIN_EMAILS` is no longer used.

### Administrator provisioning

An authorized Supabase operator must verify the person's identity and account
ownership, then provision their exact **Auth user ID** through the trusted SQL
editor/administrative connection. Do not identify the target solely by an
unverified signup email or auto-confirmed email flag.

Run the following only for an approved account, replacing the placeholder UUID:

```sql
begin;
do $$
declare
  target uuid := 'REPLACE_WITH_VERIFIED_AUTH_USER_UUID';
begin
  update public.profiles set role = 'admin'
  where id = target and status = 'active';
  if not found then
    raise exception 'Active profile not found';
  end if;
  insert into public.admin_actions (admin_id, action, target_type, target_id, details)
  values (target, 'operator_admin_provisioning', 'profile', target,
          '{"method":"trusted_operator_verified_user_id"}'::jsonb);
end;
$$;
commit;
```

Record the operator/change reference in your deployment log. This is an explicit
operator task, never a public server action. MFA enforcement remains a separate
deployment decision.

## Surfaces

| Route | What it does |
| --- | --- |
| `/` | KPIs: users, applications pipeline, earnings totals, recent activity |
| `/opportunities` | Draft → publish → close lifecycle; publish fans out to opted-in users |
| `/opportunities/[id]` | Full listing editor (markdown) + reusable **steps builder** with quiz questions |
| `/users` | Search by name/email/phone; ban/unban with profile/RLS and Auth restrictions plus audit trail |
| `/applications` | Pipeline review; accept/reject sends in-app + email notifications |
| `/earnings` | Console-only ledger (users never see it); add records, mark paid |
| `/referrals` | Manual referral records and settlement |
| `/deletions` | Deletion request queue — process = hard delete via auth admin |
| `/audit` | Every admin action, append-only |

## Environment variables

| Variable | Purpose |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` / `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Auth + role gate |
| `SUPABASE_SERVICE_ROLE_KEY` | All console reads/writes (service role, RLS bypass) |
| `RESEND_API_KEY` | Status-change + deletion-decision emails |
| `CRON_SECRET` | At least 32 random characters; authenticates scheduled delivery/cleanup routes |
| `NEXT_PUBLIC_SITE_URL` | Canonical URL |

## Scheduled operations and rollout

Apply shared migrations through `0018_database_pagination.sql` before deploying
the latest Experts and Admin together. Decisions, notifications, email queue
admission and audit records are transactional; repeating publish does not repeat
its announcement (including after close/reopen). Decision emails are asynchronous.

`vercel.json` schedules `/api/cron/deliveries` every five minutes and
`/api/cron/cleanup` hourly. Set `CRON_SECRET` and `RESEND_API_KEY` on Admin; both
apps must use the same Supabase project and Resend account. These sub-daily
schedules require Vercel Pro/Enterprise. On Hobby, remove the cron declarations
and configure an external authenticated scheduler instead; otherwise deployment
will fail. Schedules only run on Production, not local development or Preview.

See [the operations rollout](../../docs/plans/platform-operations-rollout.md) for
retry/retention limits, dead-letter monitoring, migration order, external
scheduling and staging checks. No worker automatically deletes user accounts.

## Commands

```sh
npm run dev --workspace=admin         # http://localhost:3002
npm run check-types --workspace=admin
npm run lint --workspace=admin
npm run build --workspace=admin
```
