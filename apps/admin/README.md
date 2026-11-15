# Dusker Admin (`apps/admin`)

Internal console for the Dusker Experts marketplace: opportunity authoring,
application review, user management, earnings/referral ledgers, deletion
requests, and the audit log.

## Access

- Same Supabase auth as the user app; the middleware gates every route on
  `profiles.role === 'admin'` (non-admins are signed out immediately).
- Bootstrap: put your email in `ADMIN_EMAILS`, sign in once, and you're
  promoted (recorded in `admin_actions`).

## Surfaces

| Route | What it does |
| --- | --- |
| `/` | KPIs: users, applications pipeline, earnings totals, recent activity |
| `/opportunities` | Draft → publish → close lifecycle; publish fans out to opted-in users |
| `/opportunities/[id]` | Full listing editor (markdown) + reusable **steps builder** with quiz questions |
| `/users` | Search by name/email/phone; ban (kills sessions instantly) / unban with audit trail |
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
| `ADMIN_EMAILS` | Bootstrap promotion |
| `RESEND_API_KEY` | Status-change + deletion-decision emails |
| `NEXT_PUBLIC_SITE_URL` | Canonical URL |

## Commands

```sh
npm run dev --workspace=admin         # http://localhost:3002
npm run check-types --workspace=admin
npm run lint --workspace=admin
npm run build --workspace=admin
```
