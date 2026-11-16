# Dusker Experts (`apps/experts`)

The user-facing hiring platform: reusable expert profiles, opportunity discovery,
1-click applications, and notifications.

## Stack

- Next.js 16 (App Router, React 19), Tailwind 4, gooey-toast
- Supabase (Postgres + Auth + Storage) — RLS-first, accessed only through `services/`
- react-hook-form + zod (`@repo/experts-shared`) on every form
- Twilio Verify (+91 SMS OTP), Resend (transactional email, SMS stubbed)

## Structure

```
app/
  (auth)/          login, signup, verify-email/phone, reset, banned
  (public)/        landing + public /jobs/[slug] listing pages (no auth)
  (user)/          app shell: home, explore, apply wizard, applications, profile, notifications
  api/             auth callback, phone OTP start/check, avatar proxy
components/        ui primitives + feature components (services-only data access)
services/          ALL Supabase access lives here (auth, profile, applications, explore, storage, notifications)
lib/               supabase clients (env-guarded), toast wrapper, RHF resolver helper, hooks
supabase/migrations/  0001–0007: full schema, RLS, triggers, buckets, onboarding
```

## Environment variables

Everything is optional at build time — the app renders "not configured" states without them.

| Variable | Purpose |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase anon key |
| `SUPABASE_SERVICE_ROLE_KEY` | Server-only (phone OTP throttle, admin bootstrap) |
| `TWILIO_ACCOUNT_SID` / `TWILIO_AUTH_TOKEN` / `TWILIO_VERIFY_SERVICE_SID` | Phone OTP (India only) |
| `RESEND_API_KEY` | Transactional email (logged to `email_log` when absent) |
| `ADMIN_EMAILS` | Comma-separated emails auto-promoted to admin on next sign-in |
| `NEXT_PUBLIC_SITE_URL` | Canonical URL for OAuth redirects / OG |

## Commands

```sh
npm run dev --workspace=experts        # http://localhost:3001
npm run check-types --workspace=experts
npm run lint --workspace=experts
npm run build --workspace=experts
```

## Applying the schema

Run the migrations in `supabase/migrations/` in order (0001 → 0007) with
`supabase db push` or the Supabase SQL editor. System step templates and
storage buckets are seeded by the migrations.

Also switch off **Auth → Providers → Confirm email** in the Supabase
dashboard: signup grants a session immediately and email verification is
handled by the platform itself (`/api/email/verify`), so users are never
blocked at the door.
