# Dusker Experts (`apps/experts`)

The user-facing hiring platform: reusable expert profiles, opportunity discovery,
1-click applications, and notifications.

## Stack

- Next.js 16 (App Router, React 19), Tailwind 4, shadcn/ui (Base UI), gooey-toast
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
supabase/migrations/  0001–0010: schema, RLS, triggers, buckets, onboarding, access repairs
```

## Environment variables

Everything is optional at build time — the app renders "not configured" states without them.

| Variable | Purpose |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase anon key |
| `SUPABASE_SERVICE_ROLE_KEY` | Server-only (phone OTP throttle, verification, notifications) |
| `TWILIO_ACCOUNT_SID` / `TWILIO_AUTH_TOKEN` / `TWILIO_VERIFY_SERVICE_SID` | Phone OTP (India only) |
| `RESEND_API_KEY` | Transactional email (logged to `email_log` when absent) |
| `NEXT_PUBLIC_SITE_URL` | Canonical URL for OAuth redirects / OG |

Admin access is provisioned explicitly by verified user ID; see
[`apps/admin/README.md`](../admin/README.md#administrator-provisioning).
`ADMIN_EMAILS` no longer grants privileges.

## WhatsApp webhook setup

The callback is `https://experts.dusker.ai/api/webhooks/whatsapp`. Deploy the
route and set `WHATSAPP_WEBHOOK_VERIFY_TOKEN` in the hosting environment, then
enter that exact value in Meta's **Verify token** field. Local `.env.local`
values are not automatically copied to hosting. Leave client certificates off
unless mutual TLS is explicitly configured.

Set `META_APP_SECRET` from Meta App settings → Basic before receiving POST
events; signatures are checked against the raw request body. Subscribe to
`messages` and ensure the app is subscribed to the WhatsApp Business Account.
Complete Meta's publication requirements for production events.

This endpoint currently acknowledges authenticated events only; it does not
store messages or delivery statuses. Phone verification still uses Twilio SMS.
WhatsApp OTP requires an approved Authentication template plus a separate secure
OTP generation, storage, expiry, and verification implementation. Keep
`WHATSAPP_OTP_TEMPLATE_NAME` and `WHATSAPP_OTP_TEMPLATE_LANGUAGE` empty until the
template is created. All WhatsApp credentials are server-only.

## Commands

```sh
npm run dev --workspace=experts        # http://localhost:3001
npm run check-types --workspace=experts
npm run lint --workspace=experts
npm run build --workspace=experts
npm run test --workspace=experts       # safe redirect regression tests
```

## Interface conventions

- Neutral semantic colors in `app/globals.css`; functional status colors only.
- 8px spacing scale; 4px controls, 6px menus, 8px panels. No card lift/shadow animations.
- Official shadcn components live in `components/ui/shadcn/`; compatibility wrappers in
  `components/ui/` keep existing forms consistent. Registry aliases are in `components.json`.
- `AppShell` uses the shadcn Sidebar with an accessible mobile drawer and account menu.
- Opportunity content and application instructions share the safe GFM `Markdown` renderer.
  Raw HTML is disabled; tables and code blocks scroll within their container.
- `useServerAction` prevents concurrent submissions, exposes inline errors, preserves Next
  redirects, and refreshes server-rendered data on success. Mutations invalidate affected routes.
- Return destinations must go through `safeReturnPath`; phone verification retains its destination.
- Review mobile navigation, keyboard focus, loading/error/empty states, long content, and
  successful/failed mutations whenever changing a user journey.

## Applying the schema

Run the migrations in `supabase/migrations/` in order (0001 → 0007) with
`supabase db push` or the Supabase SQL editor. System step templates and
storage buckets are seeded by the migrations.

Also switch off **Auth → Providers → Confirm email** in the Supabase
dashboard: signup grants a session immediately and email verification is
handled by the platform itself (`/api/email/verify`), so users are never
blocked at the door.

Signup goes straight to onboarding and does not send a verification email.
Users request email verification from **Profile → Account**. Phone verification
is handled only at `/onboarding/phone`; `/verify-phone` is a compatibility redirect.
