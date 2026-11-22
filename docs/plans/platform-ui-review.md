# Platform UI implementation review

Date: 2026-11-22. This is a completed UI slice, not completion of the entire
admin/experts refresh plan.

## Implemented

- Shared shadcn Base UI Calendar/Popover date picker in `packages/ui`, using
  React DayPicker 10.0.2, Base UI 1.9.0, and date-fns 4.4.0. Local form adapters
  retain field IDs, errors, RHF focus, required state, and date-only strings.
  Users can type `YYYY-MM-DD`, use keyboard calendar navigation, or jump by
  month/year. Birth dates, exception dates, application date questions, and
  admin earnings dates all use this control.
- Shared searchable multi-select following shadcn's Base UI Combobox pattern:
  keyboard navigation, removable chips, bounded popup, selection limits, custom
  values where appropriate, and canonical-only country choices. Replaces the
  unbounded suggestion buttons and blur focus trap in both workspaces.
- Shared website-style SVG D + 28px “usker AI” wordmark, including collapsed
  sidebar marks, correctly loaded font, neutral surfaces, and subtle website
  coral/peach/blue gradients in headers/auth/onboarding and selected navigation.
- Admin auth page now has a heading/main landmark and a consistent form card.
  Admin buttons/inputs use existing shadcn primitives. Earnings/referral dialogs
  collapse to one column; pending Cancel is disabled; referral success resets
  the form; notes errors are visible.
- Public experts homepage backed by actual published opportunities, validated
  search/type/currency filters, stable database ordering/pagination, detail links
  that preserve search context, and distinct empty/unconfigured/error states.
  Public data uses an anonymous explicit projection, never a service-role client.
- `/explore` moved outside the authenticated layout. Guests/incomplete accounts
  get public browsing; established members retain their existing personalized
  filters and saved/progress controls. The competing root redirect was removed.
- Public navigation is session-aware. Public descriptions show safe step
  summaries and keep role content above the full application card on mobile.
  Completed-step indicators use identity rather than completed-count position.
- Login/signup/onboarding and email confirmation retain a validated application
  destination. Flow-loop/external destinations are rejected. No-session signup
  explains email confirmation instead of an unexplained login redirect.
- Onboarding progress follows the current route; completed earlier steps can be
  revisited without regressing progress. Profile and optional entity forms are
  siblings rather than nested. Resume triggers are keyboard-accessible and
  upload feedback adopts the returned record.
- Date validation rejects impossible calendar dates; local-date defaults avoid
  UTC day shifts. Availability exception saves return the real ID and use the
  `(user_id,date)` conflict key, allowing correct immediate removal.
- Existing gooey-toast remains installed and mounted in both apps.

## Verification performed

- Admin and experts lint, typecheck, and production builds pass.
- Shared UI lint/typecheck and shared domain typecheck pass.
- Experts navigation/public-filter/webhook suite: 8 passing tests.
- Shared authorization/date-only suite: 4 passing tests.
- Marketing website production build passes after shared dependency additions.
- Headless Chromium production-page checks: public homepage, public `/explore`,
  expert login, and admin login at 320/375/768/1440px; no page overflow or
  uncaught browser errors.
- Browser journey: anonymous search → public detail → Apply → login → signup
  → login. Search context and application destination remain intact. This used
  read-only public listing data; no accounts/applications were created.
- Isolated fixture with the actual shared components and admin dialog/field
  wrappers: validation/focus, typing, date selection, Escape/focus restoration,
  canonical country restriction, custom option creation, no blur focus trap,
  successful form value capture, and calendar fit at all four viewport widths.
- Axe WCAG 2 A/AA and 2.1 AA checks: zero reported violations on public search,
  public role detail, signup, both login screens, calendar dialog, and combobox
  dialog. This is automated coverage, not a claim of complete accessibility.
- Screenshots and temporary browser fixtures are in
  `/tmp/opencode/platform-browser/`; these are local review artifacts, not
  committed routes or deployed demo screens.

## Remaining work / limits

- Authenticated end-to-end profile/admin operations and real OAuth/OTP/email
  confirmation still require isolated test accounts/provider configuration.
- Legacy member-only eligibility/remaining-step filters still need their
  pre-pagination data fix; the new public filters query before pagination.
- Explicit draft-start mutations, atomic final submission, versioned evidence,
  wider admin queue/detail refinements, and complete profile persistence fixes
  remain in the main plan.
- Public page projections do not themselves narrow existing direct Supabase
  table grants; the planned public API/RLS projection hardening remains open.
- No production migrations, provider setup changes, real-account mutations, or
  deployment occurred during this UI slice.
