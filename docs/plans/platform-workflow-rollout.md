# Workflow repair rollout — 2026-11-22

## Implemented

- Explicit Start application mutation; Apply rendering/prefetching only reads.
  Active signed-in experts can prepare drafts before onboarding/phone gates.
- Migration 0011 validates final prerequisites and captures answers, immutable
  question/step/listing definitions and one notification in the status-change
  transaction. Failed validation rolls back all changes. Both review pages read
  captured answers. Legacy submissions retain the existing fallback.
- Migration 0012 serializes resume add/activate per owner, validates targets
  before deactivation and returns the actual activated record.
- Migration 0013 restricts anonymous discovery columns and blocks public quiz
  definitions, internal instructions/assessment URLs and creator IDs.
- Migration 0014 forks a screening step on question add/edit/delete for one
  opportunity. Other listings remain unchanged; draft applicants must complete
  the new step ID. Submitted evidence survives question editing/deletion.
- Migration 0015 adds minimal durable deletion operations, owner-prefix storage
  enumeration including orphan files, cleanup before Auth deletion, retry UI
  and recent completions. Completed jobs clear owner UUIDs; no contact details,
  file lists or free-text reasons are copied into jobs. Incomplete operations
  retain owner UUIDs only to enable retries. Accounts remain locked after an
  interrupted deletion once locking succeeds.
- Pending deletion requests page oldest-first independently of processed
  requests, with bounded parallel email enrichment.
- Profile year mapping in save/edit directions; reversed ranges rejected;
  empty GPA stays null; entity controls inherit invalid state.
- JSON text arrays replace PostgreSQL-invalid NUL-delimited multi-choice
  answers. Question placeholders/defaults and duplicate-option validation fixed.
- Resume action body limit supports 5 MiB PDFs plus multipart headers.
- Explicit earnings/referral profile FK relationships; blank money rejected,
  intentional zero accepted. Working-country eligibility and pay comparison
  within selected currency/unit. Member filters precede page slicing.
- Explicit idempotent bookmark writes, correct saved-role links, removal of
  unconditional early badge, current-step progress, in-review active grouping.
- Admin review rejects drafts/terminal states and compares current status on
  update to detect concurrent changes before sending notifications.

## Deployment order

Local changes only. Apply 0011–0015 after the prior 0010 access-boundary rollout,
then deploy both apps together. Pause submission/review writes during this
transition: old app code emits its own notification while 0011 now owns the
submission notification. New app code requires these tables/functions. Reverting
application code alone must account for that notification ownership change.

Before production, verify real PostgREST/Auth/Storage behavior in staging:
anonymous projections/denials, RPC shapes, upload/activation, submissions,
concurrent decisions, cloned-question editing, Storage-owned account deletion,
interrupted cleanup and manual retry.

## Verification and limits

- Both apps: lint/typecheck/production builds. Shared package: lint/typecheck
  and nine tests. Existing experts navigation/filter/webhook tests retained.
- Disposable networkless PostgreSQL applies 0001–0015 and asserts access,
  failed-submission rollback, single snapshot/notification on retry, preserved
  deleted-question history, resume target/owner validation, public column grants
  and question-version isolation. Runner now waits for final TCP readiness.
- The SQL harness is not GoTrue, Storage or PostgREST. No real accounts or
  production migrations/provider configuration were changed.
- Still open: full authenticated browser/provider and fault/concurrency checks;
  database-native large-scale filters/ledger aggregation/user search; atomic
  publish/readiness/outbox and ordering; OTP admission/pending phone state;
  historical resume-file retention and atomic remove/promote; remaining editor
  dirty-state and form feedback, sidebar/tab persistence and operations polish.
- Member context reads and incomplete-job queues remain subject to deployed
  row limits. Review email delivery is not transactional. Concurrent deletion
  retry admission and provider failure injection need staging verification.
