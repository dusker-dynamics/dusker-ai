# Admin & Experts Platform Refresh — Implementation Plan

Created: 2026-11-22
Repository: `dusker-ai` (`/home/idityage/Projects/dusker-ai`)
Planning baseline: `c043776` on `main`
Status: access boundaries, shared UI/public discovery, and workflow/data-repair slices implemented. Full provider/browser verification and remaining operations work are open.

## 1. Scope

This is a repository-wide, cross-workspace plan for:

- **`apps/admin`** — recruiting, expert management, opportunity publishing, application review, and operations.
- **`apps/experts`** — public opportunity discovery, authentication, onboarding, profiles, and applications.
- **`packages/experts-shared`** — schemas, types, formatting, and domain contracts used by both apps.
- **Supabase backend** — migrations, RLS, storage, transactional operations, and authorization supporting both apps. Migrations currently live under `apps/experts/supabase/migrations`.
- Shared branding/UI extracted into an appropriate existing package if justified. The marketing website supplies the brand reference; a marketing-site redesign is not in scope.

These are practical platforms for joining experts and managing them, not decorative marketing products. Prioritize reliability, understandable workflows, refined forms, consistent layouts, and responsive behavior.

## 2. User requirements

- [ ] Clean, refined, consistent UI and forms across both apps.
- [ ] Understandable navigation, statuses, errors, and next actions.
- [ ] Responsive layouts throughout, including dialogs and long forms.
- [ ] Public experts homepage inspired by Mercor: visitors can browse actual opportunities and read descriptions without logging in.
- [ ] Authentication required for applying and private account operations, not browsing.
- [ ] Logo consistent with the website: vector D mark + static “usker AI” wordmark.
- [ ] Gooey-toast notifications with restrained motion and accessible feedback.
- [ ] Review and fix rendering, API, validation, authorization, and state bugs.
- [ ] Implement in phases with verification, rather than a single unreviewed redesign.

**Important discovery:** both apps already use **`gooey-toast`**. Retain/refine the installed integration; do not replace it with the similarly named React package `goey-toast` without a separate reason and approval.

## 3. Fresh-context handoff

The next implementation session should begin by reading this file and root `AGENTS.md`.

1. Inspect the current git diff and relevant workspace manifests before editing. Revalidate findings against current code.
2. Preserve existing user/other-agent changes. At planning time these changes were present:
   - `apps/experts/.env.example`
   - `apps/experts/README.md`
   - `apps/experts/next-env.d.ts`
   - `apps/experts/proxy.ts`
   - `apps/experts/app/api/webhooks/` (untracked)
   - `apps/experts/tests/whatsapp-webhook.test.mjs` (untracked)
3. Do not reset or overwrite these files. Investigate their intent and integrate carefully.
4. Planning was read-only: no app builds, tests, authenticated browser checks, live database checks, or migrations were run during the audits. “Confirmed” findings below are source-confirmed, not production reproductions.
5. Use isolated accounts and fixtures for destructive actions, notifications, and database tests. Do not mutate production data or send real recruiting notifications during verification.
6. Run existing workspace scripts after checking their actual names. Read the installed Turbo documentation before changing Turbo configuration or commands.
7. Record completion evidence, changed paths, decisions, and blockers as implementation progresses.
8. Do not commit, push, deploy, or run production migrations without authorization. Verify Git author/committer and GitHub identity as `dusker-dynamics` when committing/pushing, per `AGENTS.md`.

### Dedicated domain audits

- Admin UX: `ses_dfebc8e87ffespzbhKrIIacgqs`
- Expert journey: `ses_dfebc55b8ffeWu2LTT6EEN5M2b`
- API/auth/data reliability: `ses_dfebc087affemrwYPFjuxVrxwi`

Their actionable findings are consolidated here so implementation does not depend on access to those sessions.

## 4. Current foundation

Both apps use Next.js App Router, React 19, Supabase SSR/auth/database, React Hook Form, Zod, Tailwind 4, Base UI, and Hugeicons. Reuse existing primitives and neutral tokens rather than introducing a competing UI framework.

Relevant foundations:

- `packages/experts-shared/src/{schemas,constants,format}.ts`
- Both apps’ `components/ui`, `components/layout`, root layouts, and global styles.
- Both apps’ `components/toast/toaster.tsx`, `lib/toast.ts`, and `lib/hooks/use-server-action.ts`.
- `apps/experts/supabase/migrations/0001_init.sql` through `0009_security_hardening.sql`.
- Brand reference: `apps/web/components/brand-logo.tsx` and `brand-logo.module.css`.

Admin already has useful queues, filters, dialogs, detail views, and a responsive sidebar. Experts already has substantial onboarding, profile, and application functionality. Improve and repair these rather than discard them.

## 5. Product decisions

### Proposed routing

| Route | Intended access and behavior |
|---|---|
| `/` | One public opportunity-first homepage, including for signed-in visitors |
| `/explore` | Public browse view sharing listing/filter components with the homepage |
| `/jobs/[slug]` | Public published-opportunity description |
| `/home` | Private expert dashboard |
| `/profile` | Private profile settings |
| `/applications/*` | Private application progress/history |
| `/apply/[id]` | Authenticated application entry; draft creation is an explicit mutation |

- Preserve a validated local application destination through login, signup, OAuth, onboarding, verification, and profile detours.
- Reject external or malformed return destinations.
- Public navigation is session-aware: Sign in/Join for guests; My applications/Profile for authenticated experts.
- Public reads must not create application records through rendering, GET, or prefetch.
- Changing proxy allowlists alone is insufficient: public browsing must also leave the authenticated layout.

### Confirm before implementing dependent behavior

**2026-11-22 policy approval:** user approved signed-in drafts before verification with prerequisites at submission; India-only phone support; public safe step summaries only; clone/version material template edits; actual working country for eligibility; pay comparisons within one currency/unit; blank financial values rejected with explicit zero allowed. Deletion approval: retain minimal operation/admin IDs, timestamps, outcome and retry state, not contact/profile content. Implementation of these policies is tracked below and is not implied by approval alone.

- [x] **Phone/onboarding gate:** approved authenticated draft preparation before verification; prerequisites enforced at final submission.
- [x] **Country support:** approved preserving India-only phone support.
- [ ] **Admin provisioning:** explicit trusted provisioning by user ID; confirm initial provisioning and MFA expectations before removing email bootstrap.
- [x] **Public screening content:** approved safe summaries only.
- [x] **Template edits:** approved clone/version for material changes.
- [x] **Eligibility:** approved actual working country.
- [x] **Compensation:** approved comparison only within the same currency/unit.
- [x] **Financial zero values:** approved rejecting blanks and allowing intentional zero.
- [x] **Deletion retention:** approved minimal operation/admin IDs, dates, outcome and cleanup retry state, without contact/profile content after completion.

## 6. UI/UX contract

- Neutral surfaces, charcoal primary actions, subtle borders, restrained semantic colors.
- **User-approved brand accents:** reuse the marketing site's coral (`#f66c53`), peach (`#f9c4a1`), blue (`#395ac9`), and deep blue (`#294aab`) from `apps/web/app/globals.css`. Use shared semantic tokens and low-opacity gradients sparingly, consistent with the website.
- Experts: a soft brand wash in the public homepage introduction and auth/onboarding header areas; small accents for selected navigation and progress. Admin: more restrained header/brand accents and selected navigation. Keep form fields, tables, and reading surfaces neutral and opaque; maintain text/focus contrast and distinct semantic status colors.
- One clear page title, concise purpose, obvious primary action, and context-preserving navigation.
- Consistent field sizes, section widths, label spacing, helper text, required/optional markers, and submit placement.
- One-column forms on narrow screens; two-column groups only when sufficient space exists.
- Inline field errors and a focusable, linked error summary after failed submission. Toasts supplement—not replace—persistent validation feedback.
- Action-specific pending labels, duplicate-submit protection, truthful completion state, and deliberate dirty-state handling.
- Distinct loading, empty-catalog, no-match, unavailable, unauthorized, and not-found states.
- Human-readable status labels, not raw identifiers such as `in_review`.
- Desktop admin tables with intentional mobile priorities/overflow; no page-level horizontal scrolling.
- Accessible keyboard navigation, focus restoration, error associations, file controls, and dialogs. Practical 44px touch targets, 200% zoom, and reduced-motion support.
- Extract/adapt the website’s vector mark and wordmark without nesting link-owning components. Keep Admin/Experts captions and correct home destinations. Collapsed navigation uses the real D mark.
- Explicitly load the wordmark font; admin currently declares Space Grotesk without importing its stylesheet.
- Keep one root gooey-toast integration per app. Remove duplicate messages, verify modal live-region behavior and mobile placement, and avoid unnecessary package migration.

## 7. Phase 0 — Baseline and reproducibility

- [x] Review and protect existing uncommitted changes listed above (checkpoint `f067874`).
- [ ] Inventory routes, environment requirements, workspace scripts, dependencies, migrations, and test coverage.
- [x] Run baseline app lint, typecheck, production build, and existing tests; record pre-existing failures (see implementation log).
- [ ] Establish local/isolated seeded data and accounts: anonymous, active expert, incomplete expert, banned expert, active admin, banned admin.
- [ ] Include varied opportunities, question types, application statuses, and enough records to exercise pagination.
- [ ] Capture baseline key screens and browser console/network/hydration behavior.
- [ ] Check effective database grants separately from migration text; do not assume migration 0009 is effective in a deployed environment.

**Exit:** reproducible baseline, preserved user work, and an available test environment or explicit blockers.

## 8. Phase 1 — Security and authorization boundaries

### Source-evidenced issues

- Both auth services automatically promote `ADMIN_EMAILS` matches without trusted proof of mailbox control. Exploitability depends on deployed signup/verification settings and unclaimed allowlisted addresses.
- Earlier migrations grant protected profile columns directly. Revoking table-level UPDATE in migration 0009 does not revoke independent column-level grants.
- Admin mutation/resume-signing boundaries sometimes check role without active status. Proxy redirects cannot provide the sole authorization boundary.
- Admin ban handling passes a user UUID to `auth.admin.signOut`, which expects a session JWT, and ignores returned errors.
- Owner storage writes and other direct write paths lack complete active-status checks.
- Service-role cleanup/signing trusts mutable resume/avatar metadata paths without independently enforcing owner namespaces.
- Published-only RLS exposes more opportunity/template/question data through direct APIs than the public page’s explicit select suggests.

### Checklist

- [x] Remove email-only public-flow admin promotion; document explicit trusted user-ID provisioning. Deployment/operator verification and MFA decision remain open.
- [x] Add forward migration 0010 revoking protected column grants explicitly; regrant only intended editable fields. Local migration-chain assertions pass; production application remains pending.
- [ ] Centralize active-user and active-admin guards at service/action/route boundaries and SQL helpers. Admin mutation actions/resume signing and SQL admin helper are repaired; remaining expert service boundaries require review.
- [x] Correct Auth ban/session API usage and surface provider errors. Real Auth-provider ban/refresh behavior still needs staging verification.
- [x] Add restrictive profile/application/storage write policies for banned users; verify against isolated PostgreSQL. Further direct-write paths remain part of later lifecycle work.
- [ ] Enforce owner path namespaces during upload finalization, resume signing, and service-role deletion.
- [ ] Define narrow anonymous opportunity access and safe step summaries; verify effective grants/view semantics and prevent screening/private data exposure.
- [ ] Fail closed at privileged data boundaries while rendering truthful unavailable states for public reads.

**Key files:** both `services/auth.service.ts`; admin `services/users.service.ts`, `services/user-deletion.service.ts`, `app/api/resume/[id]/route.ts`; both proxies; expert migrations 0001/0002/0003/0006/0007/0008/0009.

**Verify:** fresh migration chain, `has_column_privilege`, actual PostgREST tests for all account roles, no forged verification/onboarding state, no cross-user storage paths, no accidental admin promotion.

## 9. Phase 2 — Schemas, persistence, and truthful errors

- [ ] Add typed camelCase→snake_case mappers for profile entities and communication preferences. Current payloads include incompatible fields such as `startYear` and `lookingForWork`.
- [ ] Generate/use database types on affected boundaries; reduce untyped persistence payloads.
- [ ] Fix question defaults (`options: []`, not `[""]`) and clear irrelevant fields when switching question type.
- [ ] Fix nullable `maxLength` client/server reparsing; model schema input/output deliberately instead of hiding differences with casts.
- [ ] Reject blank/whitespace required numeric fields before conversion; current coercion accepts blank money as zero.
- [ ] Disambiguate admin earnings/referral/deletion profile joins with exact FK hints; propagate failures instead of rendering empty lists.
- [ ] Replace NUL-delimited multi-select answers with typed string arrays and explicit backward-compatible read/storage handling. PostgreSQL JSONB cannot persist NUL characters.
- [ ] Align upload transport with advertised 5MB resume/2MB avatar limits; installed Next defaults reject action bodies above 1MB. Choose bounded multipart overhead or authenticated direct upload plus validated finalization.
- [ ] Standardize validation/auth/forbidden/not-found/conflict/unavailable outcomes, including field errors and safe request context.
- [ ] Stop swallowing failed reads into arrays, null, or zero across lists, totals, profiles, definitions, and auth state.
- [ ] Normalize finite positive integer pagination and bounded query inputs; handle repeated/malformed parameters.
- [ ] Correct null-name rendering and date-only formatting across timezones.

**Key files:** shared `schemas.ts`/`format.ts`; expert `app/(user)/profile/actions.ts`, `services/profile.service.ts`, `services/applications.service.ts`, `next.config.mjs`; admin `services/{earnings,referrals,deletions,opportunities}.service.ts`, `components/ui/admin-list.tsx`, `lib/forms.ts`.

**Verify:** schema input/output round trips, inserts/updates, actual FK embeds, structured answer persistence, upload boundaries, timezone cases, and injected query failures.

## 10. Phase 3 — Application lifecycle and historical integrity

- [ ] Remove draft creation from apply-page rendering; start explicitly and idempotently.
- [ ] Submitted/reviewed/completed applications open their correct read-only status/history view, not an editable wizard.
- [ ] Implement transactional submission: lock expected state/version, check ownership/active/readiness/publication/eligibility, validate all typed answers/evidence, snapshot, transition, and enqueue an idempotent notification event.
- [ ] Remove direct write paths bypassing submission or question validation. Check affected rows and surface concurrency conflicts.
- [ ] Snapshot listing/version, question prompt/type/options, answers, and submitted resume. Question deletion/editing and resume replacement must not alter submitted evidence.
- [ ] Preserve applicant history after listing closure without making all closed opportunities public.
- [ ] Enforce review/status transition rules; protect against concurrent reviewers and contradictory notifications.
- [ ] Scope completion IDs to current steps; progress cannot exceed the opportunity’s step count. Mark steps by identity, not completed-count position.
- [ ] Define version/reconfirmation rules for reused completions after material template or resume changes.
- [ ] Make resume activation atomic, verify target/affected rows, and return the actual active record.
- [ ] Replace bookmark toggle races with explicit idempotent set-saved/set-unsaved operations.
- [x] Fix saved-opportunity and publish-notification links from `/explore/[slug]` to `/jobs/[slug]`.
- [x] Keep `in_review` applications in the active dashboard grouping.

**Key files:** expert application/profile services, `app/(user)/apply/[opportunityId]/page.tsx`, `components/apply/apply-wizard.tsx`, `app/(user)/home/page.tsx`; admin application/opportunity services; forward migrations.

**Verify:** double submission, submit/withdraw/review races, edited-answer retries, failed intermediate operations, closed listings, question deletion/editing, and replaced resumes. Historical evidence remains intact and side effects are idempotent.

## 11. Phase 4 — Shared UI, brand, and feedback

- [ ] Audit and refine current primitives before extracting shared components; avoid a broad unrelated design-system rewrite.
- [x] Apply the web-style logo to public/auth/onboarding/private shells, mobile drawers, and collapsed navigation.
- [ ] Load fonts intentionally and normalize inputs, selects, passwords, file controls, field descriptions, pending states, and error summaries. Fonts, admin shadcn input/button adapters, shared date pickers, and onboarding file triggers are implemented; full form audit remains.
- [x] Replace both ChipInputs with shared shadcn/Base UI searchable multiselects. Wire labels/errors, canonical countries, bounded popups, and correct blur behavior; verified in an isolated browser fixture.
- [ ] Render every schema-constrained field error; remove explicit `aria-invalid: false` overrides in expert entity controls.
- [ ] Centralize pending-dialog close guards, including explicit Cancel buttons, escape, and outside-click paths.
- [ ] Reset successful forms appropriately; preserve unsaved edits instead of blindly resetting on refresh.
- [ ] Give mutation/refresh lifecycle one owner; remove redundant router refreshes and stale actionable controls.
- [ ] Keep existing gooey-toast helpers, eliminate duplicate OTP error toasts, and verify live regions under modal inertness.
- [ ] Separate pending state by action; email updates must not put the avatar control into “Uploading…” state.

**Key files:** both apps’ brand, field/input, layout, global CSS, toast, and action-hook files; admin `chip-input.tsx`, `dialog.tsx`, `markdown-editor.tsx`, `detail-tabs.tsx`.

## 12. Phase 5 — Public experts homepage and opportunity browsing

- [x] Resolve competing root routes; the public homepage is the single root and the redirect page is removed.
- [x] Move `/explore` outside the authenticated layout and update proxy boundaries; preserve WhatsApp webhook bypass and existing member discovery controls.
- [x] Build an opportunity-first public homepage with search/type/currency filters, real published listings, View opportunity actions, and a short application-process explanation.
- [ ] Share listing/filter/card components between `/` and `/explore`; preserve URL filters, detail back navigation, and pagination context.
- [ ] Show truthful title, summary, compensation with currency/unit, contract type, location/country restrictions, and publication state. Remove the unconditional “early applicant” badge.
- [ ] Apply all filters before pagination; compute matching totals consistently and use stable sort tie-breakers.
- [ ] Replace substring-based domain/arrangement filtering with intentional supported fields/contracts.
- [ ] Avoid raw pay comparisons across currencies and pay units; surface applicable filter context.
- [ ] Separate public DTOs from optional private saved/application/completion/eligibility context. Do not fabricate guest progress or eligibility.
- [x] Public details show readable role content, safe step summaries, real pay/location, context-preserving back links, and Apply. Mobile descriptions precede the full application card, with a compact Apply link above.
- [x] Add session-aware public navigation and scoped loading/error/empty/no-match states; retain genuine missing-record 404 handling.
- [ ] Use repository/server functions directly for SSR. Add public HTTP endpoints only if consumers need them, not redundant self-fetching APIs.
- [ ] Plan cross-deployment publication freshness: admin `revalidatePath` does not invalidate the separate experts deployment. Use deliberate invalidation or bounded TTL/version checks, with authoritative checks at submission.
- [ ] Add accurate metadata/canonicals. Only add JobPosting structured data when real listing fields support it.

**Public allowlist:** listing ID/slug/title/type, pay currency/range/unit, location/country constraints, summary, public detail description/requirements, publication version, and safe step summaries. Do not expose creator IDs, internal assessment links, applicant/profile/resume data, or full private screening definitions through a blanket policy.

**Mercor reference:** adapt browse-first information architecture, clear compensation, location restrictions, readable role sections, and Apply CTA. Do not copy its brand, job content, rates, or unsupported features.

## 13. Phase 6 — Expert onboarding, profile, and application UX

- [ ] Preserve safe return-to-application intent through every auth, signup/OAuth, onboarding, verification, and profile transition.
- [x] Remove nested onboarding forms; profile and optional entity forms are siblings, with an explicitly associated Save & continue button.
- [x] Implement revisiting earlier onboarding steps without regressing progress; route-aware navigation preserves return context. Authenticated end-to-end verification remains pending.
- [ ] Separate mandatory application prerequisites from optional profile enrichment; browsing never requires onboarding.
- [ ] Use authoritative resume upload results and reconcile replacement metadata intentionally. Add an accessible keyboard file trigger and clear upload feedback.
- [x] Map persisted `start_year`/`end_year` into editable form fields correctly; shared mapper regression test added.
- [ ] Clarify availability checkboxes as Available/Unavailable; fix real saved exception IDs rather than `tmp-*`, and upsert using `(user_id,date)`.
- [ ] Protect unsaved answers during step/tab changes and profile detours; provide Return to application.
- [ ] Respect per-question max length/type, render supplied question images, display structured selections readably, and use honest assessment completion language.
- [ ] Remove misleading “Apply in 1 click” and contradictory phone-gating text unless backed by actual behavior.
- [ ] Keep profile sections and mobile tabs understandable, with consistent action placement and clear save state.
- [ ] Explain signup success and email verification when Supabase returns no session instead of an unexplained login redirect.
- [ ] Clarify preference currency behavior; current copy references a preferred currency without exposing a selector.

**Key files:** expert `lib/navigation.ts`, auth forms/callbacks, proxy, `(onboarding)` routes/layout/actions, `components/profile/{entity-section,resume-tab,availability-tab,profile-view}.tsx`, and `components/apply/apply-wizard.tsx`.

## 14. Phase 7 — Admin recruiting and operations UX

- [ ] Focus overview on actionable queues and next actions rather than decorative statistics.
- [ ] Add complete authorized expert search/picker for earnings/referrals; replace raw UUID entry. Current name search caps at 500 and email scan at the first 1000 auth users.
- [ ] Paginate pending/processed deletions independently; old pending requests must not disappear behind the latest-200 cap. Remove sequential enrichment calls.
- [ ] Aggregate earnings server-side in the database; verify actual PostgREST row limits rather than assuming unbounded reads.
- [ ] Refine responsive lists with URL filters, correct counts, statuses, context-preserving links/pagination, and distinct empty/error states.
- [ ] Organize expert detail into Profile / Applications / Operations / Activity; scope related earnings/referrals/audit links to the selected expert.
- [ ] Refine opportunity editor grouping, Markdown preview/validation focus, dirty-state protection, and saved-vs-unsaved publication behavior.
- [ ] Add server/UI publish-readiness checks for required steps/questions. Send publication notifications only on intended transitions, idempotently.
- [ ] Show template usage/scope and provide clone/version behavior; protect other listings and historical answers.
- [ ] Make attachment/reordering deterministic and atomic. Count-based append after detach currently creates duplicate sort positions.
- [ ] Improve review evidence, submitted resume/answers, decisions, status feedback, and concurrent-review conflicts.
- [ ] Use one-column narrow earnings/referral dialogs; reset referral form after success; expose full ledger descriptions and notes without overcrowding tables.
- [ ] Add contextual confirmation/appropriate undo for consequential financial, ban, and deletion actions. Show target identity clearly.
- [ ] Fix deletion audit sequencing: account cascade removes the request before the service marks it processed. Implement approved minimized tombstone/audit handling.
- [ ] Add durable storage cleanup/retries covering orphan objects and failures, with independent ownership checks.
- [ ] Make OTP admission atomic, handle errors, and consider account/destination/IP limits. Separate pending from verified phone so delivery failure does not erase existing verification.
- [ ] Persist sidebar collapse preference, use URL-controlled detail tabs, and add proper auth-page heading/main landmarks.

## 15. Risks requiring runtime/deployment verification

Do not present these as observed production incidents:

- Actual root-route compiler failure and nested-form hydration/submit behavior.
- Supabase email-confirmation/provider settings and real effective grants.
- Proxy auth-refresh cookies on redirects and fail-open behavior during provider errors.
- Public relation shapes and actual anonymous database permissions.
- Earnings/completion truncation at deployed API row caps.
- Date-only/timezone differences and near-midnight defaults.
- Whether render-time application creation can be triggered by prefetch in the installed configuration.
- Mobile dialog overflow with keyboard, long names/files/URLs/answers, and small remove targets.
- Toast announcement behavior while dialogs make outside content inert. Installed gooey-toast uses a singleton; duplicate Strict Mode toasters are not a confirmed issue.
- Supabase account deletion behavior when the user still owns storage objects.
- MIME-only file checks do not establish actual file content safety; decide appropriate validation/security scope.
- Future caching must not mix user context with public listing records.

## 16. Verification and acceptance checklist

### Automated

- [ ] Existing lint/typecheck/build scripts for both apps; shared package checks; web build if shared branding/dependencies affect it.
- [ ] Preserve/run expert navigation and WhatsApp webhook tests.
- [ ] Add schema, mapper, validation, pagination, date-formatting, ordering, and structured-answer regression tests.
- [ ] Database integration using actual migrations/PostgREST: grants/RLS, FK embeds, owner/active guards, snapshots, transitions, filters, and aggregation.
- [ ] Fault/concurrency tests: duplicate publish/start/submit, submit-vs-withdraw/review, failed intermediate requests, resume activation races, auth expiry, provider failures.
- [ ] Public projection tests assert absence of drafts, private fields, screening secrets, and personal data; user cookies cannot contaminate shared cache output.

### Browser journeys

- [ ] Anonymous homepage → search/filter → public detail without login or write side effects.
- [ ] Apply → login/signup/OAuth → required onboarding/verification → originally selected application; no lost intent or external redirects.
- [ ] Closed/deleted opportunity during auth/onboarding shows a clear outcome.
- [ ] Onboarding back/edit/refresh works; education/work forms do not trigger outer submission or hydration errors.
- [ ] Every profile entity and communications save persists; replace resume twice and confirm correct active metadata.
- [ ] Add availability exception, immediately remove, reload; no phantom records.
- [ ] Complete only a later step and have unrelated old completions; correct checkmarks and bounded progress.
- [ ] Submitted/reviewed/withdrawn applications are in correct states and historical evidence remains unchanged after listing/template/resume changes.
- [ ] All admin question types support create/edit, blank optional max length, valid choices, and type switching.
- [ ] Create/edit/publish/review works with readiness checks, shared templates, saved state, and conflict handling.
- [ ] Financial/referral/ban/deletion workflows show truthful results and safe contextual confirmations.
- [ ] Test old pending deletion, >1000 users, matches on later pages, equal sort values, missing joins, long data, empty catalog, no matches, and backend failure.
- [ ] No unhandled errors, request loops, hydration warnings, nested forms, accidental render mutations, or false success.

### UI quality and performance

- [ ] Verify 320/375/768/1024/1280/1440px, mobile keyboard, and 200% zoom; no page-level overflow.
- [ ] Keyboard/screen-reader review: navigation, tabs, filters, dialogs, file controls, summaries, field errors, and toast announcements.
- [ ] Reduced-motion support and responsive toast placement.
- [ ] Production-build mobile audit for public browse/detail and representative authenticated views where feasible; target 90+ and report actual scope/limitations.

## 17. Review and delivery sequence

Deliver small vertical slices:

1. Baseline, security/data correctness, and migration proposal.
2. Shared forms, brand, toast, and shells.
3. Public opportunities homepage/detail and complete auth-return journey.
4. Expert onboarding/profile/application refinements.
5. Admin recruiting/operations refinements.
6. Cross-app regression, accessibility, responsive, and performance review.

At each handoff record changed paths, tests actually run, relevant screenshots, unresolved risks, and migration/deployment order. Ask for feedback before expanding the visual direction. Do not equate passing typecheck with resolved UX/API issues.

## 18. Progress log

- [x] Dedicated admin UX source audit.
- [x] Dedicated experts journey source audit.
- [x] Dedicated API/auth/data reliability source audit.
- [x] Consolidated repository plan saved for a fresh-context session.
- [ ] Product/security policy decisions confirmed.
- [ ] Baseline verification completed.
- [x] Implementation started.

### Implementation log — 2026-11-22, access-boundary slice

- All pre-existing changes and this plan were committed as `f067874` before implementation. Git author/committer and authenticated GitHub identity were verified as `dusker-dynamics`; no push was performed.
- Baseline admin lint/typecheck/build passed. Experts lint passed; typecheck/build failed on possibly undefined `returnPath` in onboarding phone. Added a fallback; both app builds/typechecks now pass.
- Installed Next built successfully with the two root-page definitions after the type fix. The source routing duplication still needs cleanup, but the audit's suspected compiler collision was **not reproduced**.
- Removed `ADMIN_EMAILS` auto-promotion from both login services and environment examples; documented explicit operator provisioning. Existing roles are unchanged.
- Admin mutation actions now use a shared active-admin guard. Failed account checks cannot return login success. Privileged resume signing/cleanup checks owner paths, and cleanup fails before account deletion if metadata cannot be read.
- Replaced invalid UUID-based Auth signOut with checked provider ban/unban calls; profile gates block access independently of the provider operation.
- Added migration `0010_access_boundaries.sql`: effective column-grant repair, active-only SQL admin helper, restrictive write policies, and owner-path constraints for new/updated rows.
- Added shared authorization/path regression tests and disposable PostgreSQL migration/RLS tests. All 0001–0010 migrations and access assertions pass locally. This does not verify GoTrue, Storage HTTP, or PostgREST behavior.
- Rollout instructions and remaining limitations: `docs/plans/platform-access-rollout.md`. No production database or real account mutations were performed.
- Shared package baseline lint failed because it had no ESLint configuration. Added the repository's shared base config; package lint, typecheck, and regression tests pass.
- UI/screenshots, public browsing, seeded authenticated browser journeys, and the rest of the plan have not been implemented or verified in this slice.

### Implementation log — 2026-11-22, shared UI and public discovery slice

- User confirmed minimal use of website gradients and current shadcn components for interactive controls.
- Implemented shared Calendar/Popover date pickers and searchable Combobox multiselects using the current shadcn Base UI composition. Installed React DayPicker 10.0.2/date-fns 4.4.0 in `@repo/ui`; reused Base UI 1.9.0. Both apps consume the same components.
- Implemented vector branding, subtle shared palette treatments, auth/layout refinements, responsive admin modal fields, and stronger calendar-date validation.
- Implemented public opportunities homepage and guest `/explore`, public role-detail refinements, validated filters, and auth/onboarding return-destination propagation. Existing member-only discovery controls are preserved; their legacy post-pagination filtering issue is still open.
- Removed nested onboarding forms, corrected resume replacement feedback, made file triggers keyboard-accessible, and fixed availability exceptions using persisted IDs and date conflict handling.
- Builds, typechecks, browser viewport/journey/control checks, and targeted automated accessibility scans pass. Detailed evidence and explicit remaining limits: `docs/plans/platform-ui-review.md`.
- Do not mark the whole plan complete. Authenticated end-to-end provider/data flows and remaining API/review/operations work are still pending.

### Implementation log — 2026-11-22, workflow and data repair

- Approved policy decisions are recorded in section 5. Implemented explicit draft creation, submission prerequisites/atomic evidence and notification capture, profile year mapping/schema fixes, JSON multi-choice values, atomic resume activation, public column restrictions and scoped screening versioning.
- Implemented working-country/pay-context filters, idempotent bookmarks, correct links/badges/progress, review compare-and-set, explicit earnings/referral FK embeds, independent deletion pagination and durable minimized deletion/cleanup retries.
- Added forward migrations 0011–0015 and isolated SQL regression coverage. Both apps build/lint/typecheck; domain suite has nine passing tests; experts suite has eight. PostgreSQL applies all migrations and passes access/submission/resume/projection/version assertions.
- Deployment sequence, exact coverage and remaining work: `docs/plans/platform-workflow-rollout.md`. Do not deploy these apps before their migrations. No production/provider mutations were performed.

**Fresh-session prompt:**

> Read `AGENTS.md` and `docs/plans/admin-experts-refresh.md`. Inspect the current git diff and preserve existing expert webhook/auth changes. Start with Phase 0 and the highest-priority correctness/security work. Revalidate findings, use isolated test data, and update checklist evidence as you progress. Do not commit, deploy, or run production migrations without approval.
