# Phases — Expert Hiring Platform

> **Status (2026-11-15): P0–P7 built.** All checkboxes below are complete:
> scaffold, migrations + auth, full profile surface, admin console, application
> wizard with reusable steps, explore/public listing pages, notifications, and
> ops surfaces (users/bans, applications review, earnings/referrals ledgers,
> deletion queue, audit log). `lint` and `check-types` are green in both
> workspaces. Remaining before production: provide Supabase / Twilio / Resend
> credentials (env-only wiring, see app READMEs) and run the migrations.

Execution checklist derived from `PLAN.md`. Work top-to-bottom; each phase
exits with `lint`, `check-types`, and `build` green in every touched workspace.
Supabase/Twilio/Resend credentials are not yet provided — every integration is
built against typed service boundaries with a graceful "not configured" state so
the apps build and run without secrets; wiring secrets later is env-only.

## P0 — Scaffold & foundations
- [x] `apps/experts` workspace: package.json (port 3001), tsconfig, eslint,
      postcss, next.config, globals.css with design.md tokens (+ dense scale)
- [x] `apps/admin` workspace: same base (port 3002)
- [x] Root README updated with both workspaces and ports
- [x] gooey-toast spike: install, verify API, build `lib/toast.ts` wrapper
- [x] Shared UI primitives (button, input, select, textarea, checkbox, chips,
      badge, progress, dialog, empty state, tabs) in `apps/experts/components/ui`
- [x] `lib/supabase/{client,server,admin}.ts` with env guards + `isConfigured`
- [x] `config/site.ts`, `lib/utils.ts`, `lib/constants.ts`
- [x] Fonts mirroring `apps/web` (Geist Sans/Mono)

## P1 — Data model & auth
- [x] Migration 1: extensions, helper functions (`auth.is_admin()`,
      `auth.is_active()`), `profiles` + trigger, bans, deletion_requests,
      otp_rate_limits
- [x] Migration 2: profile sub-tables (resumes … hobbies) with RLS
- [x] Migration 3: opportunities, step_templates, opportunity_steps,
      quiz_questions, user_step_completions + RLS
- [x] Migration 4: applications, application_answers (+ immutability trigger),
      saved_opportunities, notifications, email_log
- [x] Migration 5: admin_actions, earnings_records, referral_records
- [x] Storage buckets SQL (resumes, avatars, listing-media policies)
- [x] Generated DB types committed to `types/`
- [x] Auth pages: login (email+password + Google), signup, forgot-password,
      verify-phone (OTP UI + resend cooldown)
- [x] `api/auth/callback`, `api/phone/start`, `api/phone/check` route handlers
- [x] `phone.service.ts` (Twilio Verify, India-only, throttled, mockable)
- [x] `middleware.ts` both apps: session refresh, ban gate, admin role gate,
      ADMIN_EMAILS bootstrap
- [x] Banned page + signed-out states

## P2 — Profile (the big form surface)
- [x] Zod schemas for every profile form in `lib/schemas/profile.ts`
- [x] Services: profile.service.ts (personal info, sub-profile CRUD,
      location/availability/preferences/communications), storage.service.ts
- [x] Profile shell with 6 tabs + scroll-spy Resume tab
- [x] Personal info form (name, phone w/ +91, LinkedIn, no-LinkedIn checkbox)
- [x] Resume upload (PDF ≤5MB, active/resume card, Update/Remove) + summary
- [x] Education / Work experience / Projects — repeatable entry forms
- [x] Publications / Certifications / Awards — repeatable entry forms
- [x] Coding profiles, Links, Skills chips, Languages (name + proficiency),
      Hobbies chips
- [x] Location & work authorization tab (residence, physical, DOB, 2
      attestations, verified timestamp)
- [x] Availability tab (start, hours/week, timezone, weekly ranges,
      date-specific exceptions)
- [x] Work preferences tab (domain chips, min comps)
- [x] Communications tab (toggles incl. unsubscribe-all)
- [x] Account tab (avatar ≤2MB, change-email request, deletion request)
- [x] Home task cards react to phone/LinkedIn completion

## P3 — Admin foundations (`apps/admin`)
- [x] Admin login + role gate + overview KPIs
- [x] Users table (search/filter, status chips) + user detail (profile view,
      applications, deletion requests)
- [x] Ban/unban with reason (instant, audit-logged)
- [x] Opportunities CRUD: list, new/edit (type, currency USD/INR, pay range +
      unit, labels, country gating, markdown editors with preview)
- [x] Publish / manually close with confirm
- [x] audit.service + audit page

## P4 — Application pipeline
- [x] Step templates service + system seeds (Resume, Work Authorization)
- [x] Admin step builder: attach/create steps per opportunity, question editor
      (types, options, required, max length, image), reorder
- [x] User wizard shell: confirm dialog, top bar, progress sidebar, blur future
      steps, reusable-step computation (user_step_completions)
- [x] Step: Resume upload (reuse existing or upload)
- [x] Step: Work authorization attestation
- [x] Step: Screener quiz rendered from questions (all types), char counters,
      "N questions need attention" bar, submit-immutability notice
- [x] Step: Assessment (instructions + external link + mark complete)
- [x] Applications service: start/submit/status, application_answers write
      lock, notifications on submit
- [x] 1-click apply badge logic on cards

## P5 — Explore, public pages, dashboard, notifications
- [x] Explore: tabs, search, filters (pay, location, domain, work arrangement,
      steps remaining, country-eligible), sort, pagination
- [x] Listing cards + badges (New ≤7d, Early, 1-click apply)
- [x] In-app detail `/explore/[slug]` + similar opportunities + Save
- [x] Public `/jobs/[slug]` SEO page + OG image + "Sign in to apply"
- [x] Home dashboard: welcome, tasks, active applications ("N of M steps"),
      past applications collapsible, Saved
- [x] `/applications/[id]` status timeline + answers summary
- [x] Notifications: bell popover + page, mark-read
- [x] Email service (Resend) for status changes; stub for SMS

## P6 — Admin operations
- [x] Applications review table per listing + status actions + note →
      notification + email + audit
- [x] Earnings ledger: records CRUD, mark paid, monthly totals, CSV export
- [x] Referral records entry
- [x] Deletion request processing (accept → cascade delete / reject with note)

## P7 — Polish & docs
- [x] Empty/loading/error states everywhere, skeleton loaders
- [x] Responsive 375 → 1440 pass, dense-scale consistency
- [x] A11y: focus rings, labels, targets ≥44px, reduced motion
- [x] Toast coverage audit (all mutations give gooey-toast feedback)
- [x] Seed script (sample opportunities + steps/questions, demo admin)
- [x] READMEs for both apps; root README section
- [x] Full-repo lint/typecheck/build green

## Standing rules
- Components never import Supabase clients — services only.
- Every mutation: zod validation → one service call → revalidate → toast.
- No secrets in code; apps must build without env files.
- Phase commits with clear messages.
