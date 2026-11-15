# Phases — Expert Hiring Platform

Execution checklist derived from `PLAN.md`. Work top-to-bottom; each phase
exits with `lint`, `check-types`, and `build` green in every touched workspace.
Supabase/Twilio/Resend credentials are not yet provided — every integration is
built against typed service boundaries with a graceful "not configured" state so
the apps build and run without secrets; wiring secrets later is env-only.

## P0 — Scaffold & foundations
- [ ] `apps/experts` workspace: package.json (port 3001), tsconfig, eslint,
      postcss, next.config, globals.css with design.md tokens (+ dense scale)
- [ ] `apps/admin` workspace: same base (port 3002)
- [ ] Root README updated with both workspaces and ports
- [ ] gooey-toast spike: install, verify API, build `lib/toast.ts` wrapper
- [ ] Shared UI primitives (button, input, select, textarea, checkbox, chips,
      badge, progress, dialog, empty state, tabs) in `apps/experts/components/ui`
- [ ] `lib/supabase/{client,server,admin}.ts` with env guards + `isConfigured`
- [ ] `config/site.ts`, `lib/utils.ts`, `lib/constants.ts`
- [ ] Fonts mirroring `apps/web` (Geist Sans/Mono)

## P1 — Data model & auth
- [ ] Migration 1: extensions, helper functions (`auth.is_admin()`,
      `auth.is_active()`), `profiles` + trigger, bans, deletion_requests,
      otp_rate_limits
- [ ] Migration 2: profile sub-tables (resumes … hobbies) with RLS
- [ ] Migration 3: opportunities, step_templates, opportunity_steps,
      quiz_questions, user_step_completions + RLS
- [ ] Migration 4: applications, application_answers (+ immutability trigger),
      saved_opportunities, notifications, email_log
- [ ] Migration 5: admin_actions, earnings_records, referral_records
- [ ] Storage buckets SQL (resumes, avatars, listing-media policies)
- [ ] Generated DB types committed to `types/`
- [ ] Auth pages: login (email+password + Google), signup, forgot-password,
      verify-phone (OTP UI + resend cooldown)
- [ ] `api/auth/callback`, `api/phone/start`, `api/phone/check` route handlers
- [ ] `phone.service.ts` (Twilio Verify, India-only, throttled, mockable)
- [ ] `middleware.ts` both apps: session refresh, ban gate, admin role gate,
      ADMIN_EMAILS bootstrap
- [ ] Banned page + signed-out states

## P2 — Profile (the big form surface)
- [ ] Zod schemas for every profile form in `lib/schemas/profile.ts`
- [ ] Services: profile.service.ts (personal info, sub-profile CRUD,
      location/availability/preferences/communications), storage.service.ts
- [ ] Profile shell with 6 tabs + scroll-spy Resume tab
- [ ] Personal info form (name, phone w/ +91, LinkedIn, no-LinkedIn checkbox)
- [ ] Resume upload (PDF ≤5MB, active/resume card, Update/Remove) + summary
- [ ] Education / Work experience / Projects — repeatable entry forms
- [ ] Publications / Certifications / Awards — repeatable entry forms
- [ ] Coding profiles, Links, Skills chips, Languages (name + proficiency),
      Hobbies chips
- [ ] Location & work authorization tab (residence, physical, DOB, 2
      attestations, verified timestamp)
- [ ] Availability tab (start, hours/week, timezone, weekly ranges,
      date-specific exceptions)
- [ ] Work preferences tab (domain chips, min comps)
- [ ] Communications tab (toggles incl. unsubscribe-all)
- [ ] Account tab (avatar ≤2MB, change-email request, deletion request)
- [ ] Home task cards react to phone/LinkedIn completion

## P3 — Admin foundations (`apps/admin`)
- [ ] Admin login + role gate + overview KPIs
- [ ] Users table (search/filter, status chips) + user detail (profile view,
      applications, deletion requests)
- [ ] Ban/unban with reason (instant, audit-logged)
- [ ] Opportunities CRUD: list, new/edit (type, currency USD/INR, pay range +
      unit, labels, country gating, markdown editors with preview)
- [ ] Publish / manually close with confirm
- [ ] audit.service + audit page

## P4 — Application pipeline
- [ ] Step templates service + system seeds (Resume, Work Authorization)
- [ ] Admin step builder: attach/create steps per opportunity, question editor
      (types, options, required, max length, image), reorder
- [ ] User wizard shell: confirm dialog, top bar, progress sidebar, blur future
      steps, reusable-step computation (user_step_completions)
- [ ] Step: Resume upload (reuse existing or upload)
- [ ] Step: Work authorization attestation
- [ ] Step: Screener quiz rendered from questions (all types), char counters,
      "N questions need attention" bar, submit-immutability notice
- [ ] Step: Assessment (instructions + external link + mark complete)
- [ ] Applications service: start/submit/status, application_answers write
      lock, notifications on submit
- [ ] 1-click apply badge logic on cards

## P5 — Explore, public pages, dashboard, notifications
- [ ] Explore: tabs, search, filters (pay, location, domain, work arrangement,
      steps remaining, country-eligible), sort, pagination
- [ ] Listing cards + badges (New ≤7d, Early, 1-click apply)
- [ ] In-app detail `/explore/[slug]` + similar opportunities + Save
- [ ] Public `/jobs/[slug]` SEO page + OG image + "Sign in to apply"
- [ ] Home dashboard: welcome, tasks, active applications ("N of M steps"),
      past applications collapsible, Saved
- [ ] `/applications/[id]` status timeline + answers summary
- [ ] Notifications: bell popover + page, mark-read
- [ ] Email service (Resend) for status changes; stub for SMS

## P6 — Admin operations
- [ ] Applications review table per listing + status actions + note →
      notification + email + audit
- [ ] Earnings ledger: records CRUD, mark paid, monthly totals, CSV export
- [ ] Referral records entry
- [ ] Deletion request processing (accept → cascade delete / reject with note)

## P7 — Polish & docs
- [ ] Empty/loading/error states everywhere, skeleton loaders
- [ ] Responsive 375 → 1440 pass, dense-scale consistency
- [ ] A11y: focus rings, labels, targets ≥44px, reduced motion
- [ ] Toast coverage audit (all mutations give gooey-toast feedback)
- [ ] Seed script (sample opportunities + steps/questions, demo admin)
- [ ] READMEs for both apps; root README section
- [ ] Full-repo lint/typecheck/build green

## Standing rules
- Components never import Supabase clients — services only.
- Every mutation: zod validation → one service call → revalidate → toast.
- No secrets in code; apps must build without env files.
- Phase commits with clear messages.
