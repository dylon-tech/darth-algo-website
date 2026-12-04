# Setup review visibility and runtime readiness

Work: DA-SETUP-INBOX-READONLY-20261204-v1. Darth Algo Operations 1.2.0.

## What this release completes

The current founder Inbox does not consume the existing subscription activation evidence table. An owner can have recorded checkout evidence needing setup review without seeing it in the main attention workflow. The separate activation endpoint also initializes its schema, so it cannot safely answer a read-only migration-readiness question.

This release adds two bounded read paths:

- The existing Inbox projects up to 80 unresolved activation records as setup-review items. It works with the existing paid-only schema and with optional trial evidence columns from the future PR159 migration. Missing or unreadable storage produces partial coverage and an unknown unread total. Reads do not initialize a table or query Stripe.
- `/api/owner/subscription-activation-readiness` uses the existing owner session and private response headers to return database catalog metadata in a read-only transaction. It reports role/schema, relation identity, ownership privileges, columns/defaults, constraints, table size and lock counts. It returns no customer rows, credentials or raw failing query text. It cannot migrate the table, grant access, change billing or contact a provider.

Setup items keep stable checkout-based identities. Paid/trial evidence is explicitly historical; neither is an access confirmation. Canceled or separately verified records leave the active queue. A saved trial end can request a new status review once without generating a fresh unread alert on every refresh. Existing Inbox read/hide/snooze controls affect presentation only. Shared client/API ID validation also preserves access-request deep links after a refresh.

## Deliberately separate second stage

This branch does not change `subscription-activation.ts`, its policy, Stripe webhook capture, any schema initializer, or runtime environment. Main still excludes zero-total trial checkouts. The completed collector/migration remains in existing draft PR159 until actual production schema and ownership readiness can be verified. A correctly registered webhook is not evidence that zero-total trials are already recorded.

Direct local access to the authoritative Neon host could not resolve in the current execution environment. The owner's browser was also unpaired during preparation. The catalog endpoint supplies an authorized production-runtime read path after deployment and owner authentication; it does not bypass that authentication. The three discovered Supabase projects remain inactive and are not used.

## Validation and release

The isolated setup-review test covers old-schema records, missing source coverage, optional future trial evidence, stable expiry state, terminal filtering, shared IDs and presentation-only controls. The readiness test checks authenticated access, private responses, read-only metadata queries, missing schema and errors without initialization/provider calls. Existing Inbox, summary, finance, access and current-version content review regressions remain applicable.

Local verification passed on December 4: both new focused tests; existing Inbox, summary, finance, access and review-notice suites; TypeScript; changed-file ESLint; `git diff --check`; and `NEXT_TELEMETRY_DISABLED=1 AI_OS_AI_ENABLED=false AI_OS_AUTONOMY_ENABLED=false npm run build` (58 static pages, including the new dynamic readiness route). Existing unrelated image/unused-variable warnings remain. The actual catalog SQL also executed against local PGlite for missing/legacy tables and alternate search paths; this does not establish production PostgreSQL privileges or migration readiness. No package or lockfile change is included.

Before calling this live, verify exact-head CI and a READY production deployment on the merged SHA. Owner endpoint reads must remain unauthorized without a valid session. After owner authentication, read the catalog response and save the actual dated evidence privately before considering PR159. A missing table is not a healthy empty queue, and a successful catalog read is not proof of customer activation or successful delivery of a new webhook event.

Rollback is the normal application revert. This stage performs no schema migration, so it needs no database rollback and does not remove any recorded evidence.

Lesson: finish an independent read-only integration when a separate migration is blocked, and expose a narrowly scoped authorized diagnostic path instead of weakening the migration gate.
