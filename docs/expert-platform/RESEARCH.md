# Mercor Research Notes (work.mercor.com)

Everything below was captured from the logged-in Mercor session on 11/15/26 via the
local browser. This is the reference for the expert platform build; the build plan
(`PLAN.md`) maps each pattern to our implementation. Screenshots live in
`/tmp/opencode/mercor_*.png` (session-local; summarized here so nothing depends on them).

## 1. Information architecture

Sidebar (left, icons + labels): Explore, Home, Referrals, Learn, Earnings, Profile.
Top-right of content: notification bell (popover) and avatar (user menu).
Referrals and Earnings are explicitly **out of scope** for our build.

- **Explore** — opportunity discovery (`/explore`)
- **Home** — dashboard (`/home?tab=applications`)
- **Learn** — Mercor Academy course/certification hub (`/learn`). Course cards
  ("Introduction to Agents", lessons + hours + instructor + certificate preview).
  Out of scope for v1.
- **Profile** — multi-tab profile editor (`/profile?tab=...`)
- **Notifications** — popover, tabs All / Unread, settings gear, empty state
  "You don't have any notifications".
- **User menu** — "Signed in as {email}", Support, Privacy and cookies, Settings,
  Sign out (red).

## 2. Explore page

- Heading "Explore opportunities"; two tabs: **Project-based** and **One-time**.
- Search box; **Filter** dropdown (Pay Rate, Location, Domain, Referral Amount,
  Work Arrangement, Application Steps Remaining); **Priority** dropdown (sort).
- "Refer & earn" button (skip).
- Listing cards contain: title, pay range + unit ("$20–$80 per task", "$90/hour"),
  contract type ("Hourly contract"), location ("Remote"), badges (**New opportunity**,
  **Early applicant**), avatar row + "**N hired this month**", referral bonus $
  (skip), **1-click apply** badge on some cards.
- Pagination: many pages (24 seen), ~24 cards per page.
- Selecting a card opens an inline **detail panel**; URL becomes
  `/explore?listingId=list_...`. Card then shows an "Apply ↗" affordance.
- One-time tab lists per-task work ("(US Only) iPhone Users…" style listings).

## 3. Listing detail panel

1. **Header**: title, pay range + unit, contract type, Remote, badges
   (New opportunity, Early applicant).
2. **Application progress block** (collapsible):
   - Progress "2 of 3 steps completed · 67%"
   - Steps with status: Resume — *Uploaded on 11/01/26* ✓; Onboarding Screener
     Quiz — *Not done* ○; Work Authorization — *Completed on 08/23/26* ✓
   - Key copy: *"All application steps are reused whenever another role requires
     the same step, so you never have to upload your resume or take the same
     interview twice."*
3. **"What the work looks like"** — long rich text: description paragraphs,
   requirement bullets, "What this covers", "How it works" (numbered steps),
   "What to expect", EEO/legal statement.
4. **Similar opportunities** carousel.
5. Testimonials ("One interview, real results") + "Explore all opportunities →".
6. "Posted N days ago".
7. **Sticky footer**: "Continue application" (primary) + Save/bookmark button.

## 4. Application flow

- Clicking Continue application opens a **confirm dialog**: role name, pay range,
  profile card (avatar, "Aditya Maurya", edit pencil), "Continue application".
- Then a **wizard page** `/jobs/apply/candidate_XXX?returnPath=/explore`:
  - Top bar: "Go back", "View listing", FAQ, Contact support.
  - Left sidebar: "{Role} Application", progress "2 of 3 steps done 67%",
    ordered step list (completed steps get ✓; future step names blurred until
    reached), "Next" button bottom-right.
- Steps observed: Upload Resume ✓, Work Authorization ✓, Onboarding Screener Quiz ○.
- **Screener quiz step**: intro/context text + image; progress bar
  "0 of 9 questions completed"; hint "Keep scrolling to submit".
  - Question types seen: short text with 0/500 character counter, dropdowns
    ("Select an option"), (context image shared across questions 7–9).
  - End: *"Please review your answers carefully; you cannot change your form
    responses once submitted."* + Submit + red validation "**9 questions need
    attention**".
- Submitting creates the application record; it appears on Home → Applications as
  an **active application** card with "N of M steps completed" badge.
- **Reusable steps**: the same step (resume, authorization, quiz) counts as
  complete across every listing that requires it — progress is per-user per-step,
  not per-application.

## 5. Home dashboard

- "Welcome back, {name}!"
- **Important tasks** cards: "Enable Text Notifications" (→ phone OTP) and
  "Link LinkedIn".
- Tabs: Contracts, Offers, Amendments, **Applications**, Assessments, Saved.
  Empty states like "You don't have any contracts yet".
- **Applications tab**: active section "Applications (1)" — card with role, rate,
  "Hourly contract · Mercor", "Started on 11/15/26", yellow "2 of 3 steps
  completed" badge. Collapsible **"Past applications (2)"** — cards with role,
  rate, "Started on 11/01/26", gray "Applications closed" badge.
- **Assessments tab**: gradient explainer banner; assessment cards
  ("Domain Expert Interview (CORE)" 12 min, "Code Review Session (CORE)" 25 min,
  "Start interview" buttons); collapsible "Data-Type Assessments (25)" with
  filter + search.

## 6. Profile

`/profile?tab=resume|location|availability|work-preferences|communications|account`.
The Resume tab is one long page with a scroll-spy sub-sidebar. Tabs observed in full:

### 6.1 Resume tab (sections, top → bottom)

- **Personal info**: Full legal name* ("Aditya Maurya"), Email (disabled —
  "change via Account tab"), Phone number* (country flag +91), LinkedIn URL*
  + "I don't have a LinkedIn" checkbox + "Connect LinkedIn" verify button
  ("6x higher chances").
- **Resume**: file card (resume-1.pdf, uploaded 11/01/26) with Update / Remove.
- **Summary**: "Profile summary" textarea.
- **Education** (repeatable, removable): School, Degree, Start year (select),
  End year (select), Major, GPA. "+ Add education".
- **Work experience** (repeatable): Company, Role, Start year, End year, City,
  Country (select), Description textarea. "+ Add work experience".
- **Projects** (repeatable): Project Name, Start year, End year, Description.
  "+ Add project". (Entries: Redyx, Foccus, ExpTrack.)
- **Publications**: "+ Add publication" (empty for this user; fields not opened).
- **Certifications**: existing entries listed (fields not opened).
- **Awards**: listed (fields not opened).
- **Coding profiles**: HackerRank, GitHub, CodeChef, Codeforces username inputs.
- **Links**: Portfolio URL, Other links, "+ Add more links".
- **Skills**: removable chips + "Type a skill and press Enter".
- **Languages**: "What languages can you natively speak, read, and write?" —
  search multiselect.
- **Hobbies**: preset chips (Football (American), Basketball, Soccer, Cricket,
  Volleyball, Hockey, Golf, Shopping/Fashion…) + "Others (please specify) —
  press Enter to add".

### 6.2 Location & work authorization

- Sidebar note: "Where you are legally authorized to work. Last verified: 08/23/2026".
- **Location of residence**: Country (select), State/Province/Region, City,
  Postal code.
- **Physical working location**: checkbox "Same as my location of residence" +
  Country/State/City/Postal code.
- **Legal attestation**: Date of Birth (MM/DD/YYYY) + two confirm checkboxes with
  legal copy: (1) "I confirm that I am legally authorized to work from India"
  (with warranty bullets); (2) "I confirm that {city, region, country} is where I
  will be physically working from, and I agree to notify … in writing prior to
  any change."

### 6.3 Availability

- "Set when you are typically available for work. Last updated: 11/01/26".
- **Availability to start*** (select: "Immediately", …).
- **Preferred time commitment*** (number, hours/week = 40).
- **Timezone*** (select: "(UTC+05:30) Chennai, Kolkata, Mumbai, New Delhi").
- **Working hours**: one row per weekday S M T W T F S; each with time ranges
  (9:00am → 5:00pm, × remove, ⊕ add another range) and an "Unavailable" toggle row.
- **Date-specific hours**: "Specify date-based exceptions to your weekly
  availability." + "Add Exceptions" ("No active exceptions" empty state).

### 6.4 Work preferences

- **Domain interests**: multi-select chips (Software engineering, Other
  engineering, Medicine, Law, Data analysis, Finance, Business operations, Life
  Physical and Social Science, Arts & Design, Language and Audio, Humanities,
  Miscellaneous) + "Others (please specify)".
- **Minimum expected compensation**: Full-time ($/year) and Part-time ($/hour),
  with copy: "We won't reach out about roles below this. This stays private and
  won't impact your offers."

### 6.5 Communications

- **Looking for work** toggle ("Pause job related outreach…").
- **Communication channels**: Email toggle, Text message (SMS) toggle.
- **Opportunity types**: Full-time / Part-time / Referral toggles.
- **General**: Job opportunities toggle, Work-related updates toggle,
  Unsubscribe from all.

### 6.6 Account

- **Change avatar** (JPG/PNG/GIF, max 2MB).
- **Payout preferences** (Stripe) — out of scope.
- **Change email** ("Transfer all your data and account-related communications
  to a new email address.").
- **Delete account** ("Permanently delete the account and all data…") — red,
  danger-styled.

## 7. Notable product patterns worth copying

1. **Reusable application steps** keyed to the user, not the application.
2. **Progress-first UI**: every surface shows "N of M steps" completion.
3. **Profile completeness tasks** on Home (phone verification, LinkedIn).
4. **1-click apply** when every required step is already complete.
5. Screening forms are **immutable after submit**, with hard validation counts.
6. Badges create urgency: New opportunity, Early applicant, N hired this month.
7. Empty states everywhere with a single clear next action.
8. Everything saves inline; explicit "Last updated/verified" timestamps build trust.
