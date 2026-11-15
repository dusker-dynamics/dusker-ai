# Expert Hiring Platform — Build Plan (decisions locked)

A Mercor-style expert hiring platform for Dusker AI, built as **two workspace
apps** in this monorepo: `apps/experts` (user platform, port 3001) and
`apps/admin` (admin console, port 3002). All 33 open decisions are resolved —
see `QUESTIONS.md` (decision record) and `RESEARCH.md` (Mercor reference).

## 1. Scope

**In scope (v1)**

- Email+password auth **with Google OAuth** (Supabase Auth), phone verification
  via **Twilio Verify (India only)**
- Full expert profile (Mercor-mapped; languages with proficiency levels)
- Public listing pages at `/jobs/[slug]` (SEO/shareable) + in-app Explore
- Application wizard with **reusable steps** (resume, work authorization,
  screener quiz, assessment-link step), immutable answers after submit
- Application statuses: in progress → submitted → in review → accepted /
  rejected / withdrawn; manual listing close ("Applications closed")
- `apps/admin`: opportunities CRUD + step/question builder, user ban/unban,
  application review, manual earnings/referral ledger, deletion requests,
  audit log
- Forms: Supabase persistence, react-hook-form + zod, gooey-toast feedback

**Out of scope (v1)**

- User-facing earnings/referral UI (users see nothing; admin records manually)
- Payouts/Stripe, contracts/offers/amendments, interview runtime, referral
  mechanics, "N hired this month" counter, Learn/Academy content
- Scheduled application windows (manual close only), LinkedIn OAuth,
  SMS notifications (stubbed service method only)

## 2. Workspace & dependencies

Node 24+, npm 11.20.0, Turborepo 2.11.10. Ports: `web` 3000 (existing),
`experts` 3001, `admin` 3002. Single **Supabase project** shared by both apps
(migrations in `apps/experts/supabase/migrations/`), deployed on **Vercel**:
`experts.dusker.ai` (user app; admin domain TBD — suggest `admin.dusker.ai`).

| Concern | Choice |
| --- | --- |
| DB / Auth / Storage | Supabase (Postgres + RLS, Auth email + Google, Storage) |
| SMS / OTP | Twilio **Verify** (server-side only; India geo) |
| Forms | react-hook-form + `@hookform/resolvers` + zod v4 (matches `apps/web`) |
| Toasts | `gooey-toast` ^0.2.2 behind `lib/toast.ts` wrapper |
| Icons | `@hugeicons/react` + `@hugeicons/core-free-icons` |
| Styling | Tailwind 4, tokens from `design.md` (slightly denser dashboard scale) |
| Rich text | Markdown (admin textarea + live preview) via `react-markdown` + sanitize |
| Email | Resend (transactional status-change emails); service method stubbed for SMS |
| Types | `supabase gen types` output + zod as schema source of truth |

New deps: `@supabase/supabase-js`, `@supabase/ssr`, `react-hook-form`,
`@hookform/resolvers`, `gooey-toast`, `twilio`, `react-markdown`, `remark-gfm`,
`resend`, `clsx`, `tailwind-merge`. Versions mirror `apps/web` otherwise.

## 3. `apps/experts` — structure

```
apps/experts/
  app/
    layout.tsx                    # shell, fonts, ToastProvider
    globals.css                   # design.md tokens (+ dense scale vars)
    (auth)/
      login/page.tsx              # email+password + "Continue with Google"
      signup/page.tsx
      verify-phone/page.tsx       # OTP entry, resend cooldown
      forgot-password/page.tsx
    (public)/
      jobs/[slug]/page.tsx        # public SEO listing page (no auth)
      jobs/[slug]/opengraph-image # generated social card
    (user)/                       # auth required, not banned
      explore/page.tsx            # tabs, search, filters, sort, pagination
      explore/[slug]/page.tsx     # in-app detail + application progress
      home/page.tsx               # dashboard: tasks, applications, saved
      applications/[id]/page.tsx  # status timeline, answers summary
      apply/[opportunityId]/page.tsx   # wizard
      profile/page.tsx            # tabbed profile
      notifications/page.tsx
    api/
      auth/callback/route.ts      # OAuth/email-confirm exchange
      phone/start/route.ts        # Twilio Verify start
      phone/check/route.ts        # Twilio Verify check
      webhooks/resend|twilio/route.ts
  components/ ui/ layout/ forms/ listing/ application/ + screens
  config/site.ts                  # name, experts.dusker.ai, support email, nav
  lib/ supabase/{client,server,admin}.ts  schemas/ toast.ts constants.ts utils.ts
  services/                       # ALL DB/Twilio access; see §9
  supabase/ migrations/ seed.sql
  middleware.ts                   # session refresh + auth/ban guard
```

## 4. `apps/admin` — structure

Same stack; slim app, no public pages. Middleware requires
`profiles.role='admin'` on the same Supabase session; **bootstrap**: emails in
`ADMIN_EMAILS` env are auto-promoted to admin on first login (audit-logged).
Single admin in v1 — no admin-management UI.

```
apps/admin/
  app/
    login/page.tsx                # same Supabase auth (role checked)
    page.tsx                      # overview KPIs
    opportunities/page.tsx        # table: status chips, applicant counts
    opportunities/new/page.tsx
    opportunities/[id]/edit/page.tsx
    opportunities/[id]/steps/page.tsx    # step + question builder
    opportunities/[id]/applications/page.tsx   # review + status actions
    users/page.tsx
    users/[id]/page.tsx           # profile view, ban/unban, manual records,
                                  # deletion requests, application history
    earnings/page.tsx             # manual ledger + CSV export
    audit/page.tsx
  lib/, services/ (admin services with service-role client), components/
  middleware.ts                   # role gate + banned/off-role redirects
```

## 5. Design system

`design.md` tokens as-is: warm-white `#FAFAF8` canvas, charcoal `#242422`
primary, Geist Sans/Mono, 4px controls / 6px menus / 8px panels, fine `--border`
rules, 44px targets, no gradients or glass. Dashboard surfaces run a slightly
denser spacing scale (16px section gaps, 40px table rows) while keeping the
same palette/type. gooey-toast: charcoal surface, Geist type, 8px radius,
top-right; success/error/promise variants. Public `/jobs/[slug]` pages get SEO
metadata + generated OG image following `apps/web` conventions (`lib/seo.ts`
pattern, `NEXT_PUBLIC_SITE_URL=https://experts.dusker.ai`).

## 6. Data model (Supabase Postgres, single project)

All user tables: `user_id uuid → auth.users on delete cascade`, `created_at`,
`updated_at`, `sort` for repeatables.

### Identity & access

```
profiles             # 1:1 auth.users, created by DB trigger
  id uuid PK
  role text check ('user','admin') default 'user'
  status text check ('active','banned') default 'active'
  full_name text
  avatar_path text
  phone text
  phone_verified_at timestamptz
  linkedin_url text
  linkedin_no_account boolean default false
  linkedin_verified_at timestamptz
  summary text

bans                 id, user_id, reason, banned_by, banned_at, lifted_at, lift_note
deletion_requests    id, user_id, reason, status ('pending','processed'),
                     requested_at, processed_by, processed_at
otp_rate_limits      id, user_id, phone, action, created_at   # Twilio throttle
```

### Profile sub-tables

```
resumes            id, user_id, path, original_name, size_bytes, is_active, uploaded_at
education          id, user_id, school, degree, major, gpa numeric, start_year, end_year, sort
work_experience    id, user_id, company, role, city, country, start_year,
                   end_year nullable, description, sort
projects           id, user_id, name, start_year, end_year, description, sort
publications       id, user_id, title, venue, year, link, description, sort
certifications     id, user_id, name, issuer, year, link, sort
awards             id, user_id, title, issuer, year, description, sort
coding_profiles    user_id PK, hackerrank, github, codechef, codeforces
profile_links      id, user_id, kind ('portfolio'|'other'), url, label, sort
skills             id, user_id, name, unique(user_id, name)
languages          id, user_id, name, proficiency ('native'|'fluent'|
                   'conversational'|'basic'), unique(user_id, name)
hobbies            id, user_id, name, unique(user_id, name)
```

### Location, availability, preferences

```
location_details   user_id PK, country, state, city, postal_code,
                   physical_same bool, physical_country, physical_state,
                   physical_city, physical_postal_code,
                   date_of_birth date,
                   attested_authorized bool, attested_location bool,
                   work_auth_verified_at timestamptz

availability       user_id PK, start_availability text, hours_per_week int,
                   timezone text
availability_hours   id, user_id, day int 0-6, start_time, end_time, sort
availability_exceptions id, user_id, date, kind ('unavailable'|'custom'),
                   ranges jsonb, note

work_preferences   user_id PK, domains text[], others text,
                   min_comp_full_time numeric, min_comp_part_time numeric
communication_prefs user_id PK, looking_for_work bool default true,
                   channel_email bool, channel_sms bool,
                   type_full_time bool, type_part_time bool, type_referral bool,
                   notify_jobs bool, notify_updates bool, unsubscribe_all bool
```

### Opportunities & pipeline

```
opportunities
  id uuid PK, slug unique, title,
  type ('project_based'|'one_time'),
  currency ('USD'|'INR'), pay_min numeric, pay_max numeric,
  pay_unit ('hour'|'task'|'year'),
  contract_label, location_label default 'Remote',
  description_md, requirements_md,
  status ('draft'|'published'|'closed') default 'draft',   # manual close only
  country_gating text[],                                    # optional
  published_at, created_by, timestamps

step_templates                       # reusable steps
  id, name, kind ('resume'|'work_authorization'|'screener_quiz'|'assessment'|'custom'),
  description text, instructions_md text, link_url text,   # assessment step
  is_system bool, created_by, created_at
  # system seeds: "Resume", "Work Authorization"

opportunity_steps       id, opportunity_id, step_id, sort, unique(opp, step)
quiz_questions          id, step_id, type ('short_text'|'long_text'|
                        'single_choice'|'multi_choice'|'dropdown'|'number'|'date'),
                        prompt, helper_text, image_path, options jsonb,
                        max_length int, required bool default true, sort

user_step_completions   id, user_id, step_id, payload jsonb, completed_at,
                        unique(user_id, step_id)      # THE reuse mechanism

applications            id, user_id, opportunity_id,
                        status ('in_progress','submitted','in_review',
                                'accepted','rejected','withdrawn'),
                        review_note text,
                        started_at, submitted_at, timestamps,
                        unique(user_id, opportunity_id)

application_answers     id, application_id, question_id, answer jsonb,
                        answered_at, unique(application_id, question_id)
                        # insert-locked after submit (trigger + RLS)

saved_opportunities     user_id, opportunity_id, saved_at, PK(user_id, opportunity_id)
notifications           id, user_id, kind, title, body, link, read_at, created_at
email_log               id, user_id, kind, provider_id, sent_at   # Resend audit
```

### Admin-only operational tables

```
admin_actions       id, admin_id, action, target_type, target_id, details jsonb, created_at
earnings_records    id, user_id, amount numeric, currency ('USD'|'INR'),
                    kind ('earnings'|'referral_bonus'), description, effective_date,
                    status ('recorded'|'paid'), notes, added_by
referral_records    id, referrer_id, referred_name, referred_email, status,
                    bonus_amount, currency, notes, added_by
```

### Storage buckets

`resumes` (PDF ≤ 5MB, owner-writable own folder, signed URLs),
`avatars` (≤ 2MB JPG/PNG/GIF), `listing-media` (admin-write; quiz/listing
images, public read for public job pages).

### RLS highlights

- Helpers: `auth.is_admin()`, `auth.is_active()`.
- Profile/sub-profile tables: own-row select/update; writes gated on active.
- `opportunities`: **anon read where `status='published'`** (public pages);
  writes only via service-role from admin services.
- `step_templates`/`quiz_questions`: published listings' questions readable
  by authenticated users (needed by wizard); writes service-role only.
- `user_step_completions`: owner rw.
- `applications`: owner read; writes while `in_progress`; after submit only
  status changes by admin services. `application_answers`: immutable post-submit.
- `earnings_records`/`referral_records`: user reads **nothing** (decision #3) —
  admin-only via service role.
- Bans: `auth.is_active()` refuses all writes when banned; middleware signs out.

## 7. Auth, phone, bans, deletion

1. **Sign up/in**: email+password with confirmation, **plus "Continue with
   Google"** (Supabase Auth Google provider). Profile row via DB trigger;
   OAuth users get profile prefill from provider metadata.
2. **Phone OTP**: Twilio Verify — `api/phone/start` (throttle: 1 start/60s,
   5 checks/15min per user+phone), `api/phone/check` verifies and stamps
   `phone_verified_at`. `+91` default; countries limited to enabled Twilio geo
   (India). Home "Enable Text Notifications" task clears on verification.
   Required before final application submit (soft-block with task card until
   then).
3. **Guards (middleware, both apps)**: refresh session → unauthed users to
   `/login` (experts) or admin login; `status='banned'` → server sign-out +
   banned page; experts' `/apply` final submit re-checks `phone_verified_at`;
   admin app requires `role='admin'`.
4. **Bans**: admin writes `bans` row + sets status + audit action; instant.
5. **Deletion**: user requests from Profile → Account (`deletion_requests`);
   admin sees pending requests on the user page and processes (deletes data /
   rejects with note). No self-serve destructive action.

## 8. Public listing pages

`/jobs/[slug]` renders published opportunity server-side (anon RLS read):
title, pay + currency, contract/location labels, country gating label,
description/requirements markdown, "Sign in to apply" CTA (redirects back);
logged-in users get application progress + continue CTA. Full SEO metadata +
OG card. The in-app `/explore/[slug]` detail reuses the same detail component
plus the application-progress block.

## 9. Service layer rules

- Components never import Supabase clients; only `services/*` do.
- User services (experts app) use the SSR client (RLS applies).
- Admin services (admin app) use the service-role client (`import 'server-only'`).
- Server Actions validate with zod, call one service, `revalidatePath`, return
  `{ ok } | { error }` unions; forms translate errors to toasts/field errors.
- Route handlers only for Twilio/Resend I/O and auth callback.
- `notifications.service.ts` is the single writer of notifications and respects
  `communication_prefs` + `unsubscribe_all`; triggers: application submitted,
  status changed (in review/accepted/rejected + email), new published
  opportunity matching user's domain interests (batched), admin notes.

## 10. Form handling standard

One zod schema (`lib/schemas/`), one server action, one RHF form per form;
`mode: 'onBlur'`, submit disabled while pending, gooey-toast `promise()` wraps
every mutation. Shared field components (`components/forms/`: TextField,
SelectField, YearSelect, PhoneInput with +91 default, ChipMultiSelect,
TimeRangeRow, FileDrop, ProficiencySelect) wire label/hint/error/aria. Quiz
wizard keeps answers in RHF with `keepDirtyValues`, scroll-to-first-error,
"N questions need attention" bar, and the "cannot change once submitted"
notice before submit.

## 11. User side — flows

- **Explore**: Project-based / One-time tabs; search; filters (Pay Rate,
  Location, Domain, Work Arrangement, Steps Remaining, Country-eligible);
  sort; 24/page pagination. Cards: title, pay + currency, contract, Remote,
  "(India Only)" gating label, New (≤7 days) + Early (few applications, not
  yet applied) badges, 1-click apply badge when required steps are complete,
  Save toggle.
- **Detail** (`/explore/[slug]` + public `/jobs/[slug]`): header, application
  progress (steps + reused completions), markdown sections, similar
  opportunities, posted date, sticky footer Continue/Save.
- **Apply**: confirm dialog (profile card) → wizard: top bar (Go back / View
  listing / Support), left sidebar (progress %, ordered steps, future step
  names blurred), steps: Resume upload → Work authorization attestation →
  Screener quiz (dynamic from `quiz_questions`) → Assessment-link step
  (instructions + external link + "Mark complete") → Submit (immutable).
  Steps already completed elsewhere show ✓ and are skippable.
- **Home**: welcome, Important tasks (verify phone, add LinkedIn), Applications
  (active cards with "N of M steps" badge; collapsible past applications with
  status chips incl. "Applications closed" for manually-closed listings),
  Saved.
- **Application status** (`/applications/[id]`): timeline submitted → in
  review → accepted/rejected (+ optional admin note), read-only answers.
- **Profile**: six tabs mirroring Mercor (Resume scroll-spy sections,
  Location & work authorization, Availability, Work preferences, Communications,
  Account incl. deletion request). Languages select with proficiency level.

## 12. Admin side — `apps/admin`

- Overview: users, published/closed listings, applications pending review,
  pending deletion requests.
- Opportunities: create/edit (title, slug auto, type, currency USD/INR, pay
  range + unit, contract/location labels, country gating, markdown editors
  with preview), publish / manually close with confirm.
- Step builder: attach system templates (Resume, Work Authorization) or create
  custom/quiz/assessment steps; question editor (type, prompt, helper, options,
  required, max length, image); reorder.
- Applications review: per listing table (applicant, steps, answers); set
  in_review / accepted / rejected with optional note → notification + email +
  audit.
- Users: search, ban/unban with reason (instant), deletion requests, manual
  earnings/referral record entry on the user page.
- Earnings ledger: add/edit records, mark paid, monthly totals per user, CSV
  export.
- Audit: `admin_actions` feed.

## 13. File storage

Resume: single active (PDF ≤ 5MB) with Update/Remove; avatars ≤ 2MB;
listing/quiz images admin-uploaded. Signed URLs for resumes; public read for
`listing-media` (public job pages).

## 14. Build phases

Each phase exits with lint + check-types + build green in both new apps.

1. **P0 — Scaffold**: `apps/experts` (3001) + `apps/admin` (3002), tokens,
   deps, env plumbing, shells, gooey-toast spike (verify lib API early),
   Supabase project setup + first migration (profiles/trigger/RLS helpers).
2. **P1 — Auth & guards**: email+password, Google OAuth, verify-phone (Twilio
   Verify India), banned page, middleware in both apps, ADMIN_EMAILS bootstrap.
3. **P2 — Profile**: all six tabs + services/schemas + storage; Home task
   cards react to completion.
4. **P3 — Admin foundations**: admin login/gate, users + ban/unban + audit;
   opportunities CRUD + publish/manual close.
5. **P4 — Pipeline**: step templates, question builder, wizard (resume →
   authorization → quiz → assessment), reusable completions, submit
   immutability, statuses.
6. **P5 — Explore & public**: listing grid/detail, filters, saved,
   `/jobs/[slug]` public pages + SEO/OG, dashboard, notifications + Resend
   emails.
7. **P6 — Admin operations**: applications review, earnings/referral ledger,
   deletion requests.
8. **P7 — Polish**: empty/loading/error states, responsive 375→1440, a11y,
   seed data (sample listings + admin), READMEs for both workspaces.

## 15. Risks / early spikes

- **gooey-toast API**: young lib; P0 spike validates provider/variants/SSR;
  the `lib/toast.ts` wrapper keeps swap cost to one file.
- **Twilio India geo + funding**: verify sender/geo enablement before P1;
  mockable `phone.service` for offline dev.
- **RLS/trigger complexity** (reuse, immutability, ban gating): migrations
  with local `supabase test` coverage.
- **Single Supabase project**: no dev/prod split (decision #29) — protect prod
  by never running destructive migrations ad hoc; seed script targets local
  dev only.
- **Two apps, one DB**: shared schema changes ship as one migration + updated
  generated types in both workspaces in the same commit.
