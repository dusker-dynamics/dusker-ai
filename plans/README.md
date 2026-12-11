# Experts implementation handoff

Prepared against `e5d1729`, 2026-12-11. Start with the member opt-out. Each row can be verified independently; land 001 before 003 if working sequentially because both edit different functions in the same profile actions file.

| Order | Plan | Priority | Effort | Depends on | Status |
|---|---|---|---|---|---|
| 1 | [Save preferences and clarify the controls](001-communications.md) | P1 | S | — | TODO |
| 2 | [Require configured email verification](002-email-verification.md) | P1 | S | — | TODO |
| 3 | [Bind phone verification to the saved number](003-phone-integrity.md) | P1 | M | — | TODO |
| 4 | [Confirm submission and show the next action](004-submit-feedback.md) | P1 | S | — | TODO |

Baseline: 20 Experts Node tests passed at audit. Use a separate executor checkout; update a row after its gates pass. Considered and rejected: making email verification mandatory (explicit product decision); a platform-wide visual redesign (the two affected forms have specific feedback problems that can be verified directly).
