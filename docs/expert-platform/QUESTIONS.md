# Decisions — Expert Hiring Platform

All 33 open questions answered on 11/15/26. **Bold** = a choice that changed the
original default in `PLAN.md` (now updated to match). This file is the decision
record; the plan is the source of truth for implementation.

## A. Product shape

1. **App location/name**: `apps/experts` (port 3001), placeholder branding
   "Dusker Experts" (text wordmark until a logo exists).
2. **Listing types**: both — Project-based and One-time tabs.
3. **User-visible earnings/referrals**: nothing at all. Admin records stay
   invisible to users.
4. **Assessments**: simple admin-defined "Assessment" step type — instructions +
   external link, user marks complete. No interview runtime.
5. **Public listing pages**: YES — shareable/SEO pages at `/jobs/[slug]`
   (public), in-app detail at `/explore/[slug]` (auth).
6. **Card badges**: "New opportunity" + "Early applicant" only. No "N hired
   this month" counter.
7. **1-click apply**: yes — badge when all required steps are already complete.

## B. Accounts, verification & bans

8. **Sign-up**: email + password **plus Google OAuth** (configured in Supabase
   Auth).
9. **SMS/OTP**: Twilio Verify. **India only** (+91 default; country list
   restricted to enabled Twilio geo). Needs Account SID, Auth token, Verify
   Service SID.
10. **Phone verification**: required before final application submit; nagged
    via Home task card until then.
11. **LinkedIn**: URL only + "I don't have a LinkedIn" checkbox. No OAuth.
12. **Ban behavior**: instant — middleware kills sessions; banned page
    everywhere.
13. **Account deletion**: request → admin review → admin deletes. No
    self-serve destructive button.

## C. Money & listing rules

14. **Currency**: USD or INR — admin picks per listing; pay values carry that
    currency.
15. **Pay units**: hourly, per-task, and yearly (full-time salary).
16. **Country gating**: yes, optional per listing — "(India Only)"-style label,
    explore filter, apply-gate by profile country.
17. **Application windows**: manual close only. No scheduled opens/closes —
    admin flips status to closed ("Applications closed" for users).

## D. Profile data

18. **Sub-profile fields**: as proposed — Publication (title, venue, year,
    link, description), Certification (name, issuer, year, link), Award
    (title, issuer, year, description).
19. **Resume**: PDF ≤ 5MB, no parsing.
20. **Languages**: with **proficiency levels** (native / fluent /
    conversational / basic).
21. **Availability exceptions**: both types — date(s) unavailable and
    custom-hours dates.
22. **Listing content**: Markdown with live preview (description +
    requirements).

## E. Admin

23. **Admin access**: **separate admin app** — `apps/admin`, own Next.js
    workspace, authenticates against the **same Supabase Auth**; middleware
    requires `profiles.role = 'admin'`.
24. **Admin count**: just one admin. No admin-management UI; bootstrap via
    email allowlist env var (`ADMIN_EMAILS`) that promotes on first login.
25. **Earnings ledger fields**: as proposed — user, amount, currency, kind
    (earnings / referral bonus), description, effective date, status
    (recorded/paid), notes, monthly totals per user, CSV export.
26. **Review flow**: submitted → in review → accepted / rejected, optional
    note, user notified. No scheduling in v1.

## F. Notifications

27. **Channels**: in-app bell + transactional email for critical events;
    SMS stubbed for later.
28. **New-opportunity notifications**: yes — users whose domain interests
    match get notified on publish, respecting communication prefs.

## G. Infra & deployment

29. **Supabase**: single project (no dev/prod split). Migrations tracked in
    `apps/experts/supabase/`.
30. **Hosting**: Vercel (both apps), Supabase cloud.
31. **Domain**: `experts.dusker.ai` for the user platform. Admin app domain
    not fixed — suggested `admin.dusker.ai`, can start on a Vercel URL.

## H. Design

32. **Visual identity**: `design.md` tokens as-is (warm white, charcoal,
    Geist), charcoal primary, text wordmark.
33. **Density**: same palette/type, slightly tighter spacing scale for
    dashboard surfaces (tables, cards).
