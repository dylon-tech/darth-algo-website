# Trial checkout to owner setup review

Work: DA-TRIAL-SETUP-20261204-v1. Darth Algo Operations 1.2.0.

## Observed gap and implementation

The original main `87cef2324bfaeeb2b01cd19d993de7e45bb6579a` discarded every zero-total subscription checkout before recording activation evidence and did not project activation evidence into the founder Inbox. The live Swing payment link checked during this work has a two-day trial, and Stripe has returned completed zero-total trial sessions with `payment_status=paid`. Existing draft PR159 addresses this capture gap but remains unmerged.

Main `44af1fe4fb11eb039e5666f781d7b6bc81c7621d` now includes PR163's independent read-only Inbox integration and owner-authenticated catalog readiness endpoint. PR159 incorporates that main commit without changing those shared read paths. Zero-total capture and its migration remain held in this PR until the production catalog/ownership gate is met; merging the read-only stage does not make trial capture live.

This continuation reuses PR159, retains its exact plan/customer/live-subscription checks and zero-revenue semantics, and connects the existing webhook evidence to the existing owner Inbox. It does not add a scheduler or a sender. One checkout produces one stable setup-review item; replay does not create another item or reset its unread timestamp. Checkout and deletion handlers use the same per-subscription advisory transaction lock (namespace 730962); the checkout retrieves current subscription state inside that protected transaction so a concurrent cancellation is not lost before its first insert. Only unresolved setup statuses appear in the queue. Cancellation and separately recorded access verification remove the item from the active queue while its owner-only detail remains available.

The Inbox read supports the pre-migration paid-only schema. A missing or unreadable source marks coverage partial and unread counts unknown. Reading the Inbox never initializes the activation table or contacts Stripe. Recorded trials display zero-total evidence and their saved end time. Once that end passes, the item requests a current billing/access check; it does not assert that the trial converted, canceled, or remains entitled. The saved expiry timestamp can reopen an earlier hidden setup item once, without generating a new alert on every refresh.

The client and API now share ID validation. This also fixes existing access-request deep links disappearing after a refresh. Alert controls only affect Inbox presentation, never access, subscription state, or customer communication.

## Authority and system boundaries

The founder requested completion of the remaining automation work at $0 incremental spend. Implementation, isolated validation and updating existing PR159 are within this work. Root coordinates the production release after the gates below. No prices, offers, grants, refunds, billing state, customer messages, social publishers, runtime budgets or environment variables are changed.

The authoritative database is the deployed application's `DATABASE_URL` PostgreSQL/Neon connection. The December 4 provider lookup still returns three INACTIVE Supabase projects; none is the deployment target. Do not resume or migrate Supabase. Current `vercel.json` disables non-main automatic previews and permits main deployment. A preview must never run this runtime migration against production-bound credentials.

## Required read-only production readiness check

After verifying a READY production deployment containing PR163 and completing normal owner authentication, use `GET /api/owner/subscription-activation-readiness` for the fixed catalog read below. The endpoint runs in an explicit read-only transaction using the runtime database role, returns no customer rows, and reports `observed`, `not_initialized`, or `unavailable`; it never approves a migration. If the owner session is absent, retain the gate rather than using the schema-initializing subscription-activation endpoint as a diagnostic.

The equivalent catalog checks are below. They return schema metadata, sizes and lock counts, not customer records or credentials.

```sql
begin transaction read only;
set local statement_timeout = '5s';

select current_user as runtime_role, current_schema() as schema,
       to_regclass('os_subscription_activation')::text as resolved_table,
       to_regclass('public.os_subscription_activation')::text as public_table,
       has_schema_privilege(current_user, 'public', 'CREATE') as can_create_in_public;

select c.oid::regclass::text as relation,
       pg_get_userbyid(c.relowner) as owner_role,
       pg_has_role(current_user, c.relowner, 'USAGE') as owner_privileges_available,
       c.reltuples::bigint as estimated_rows,
       pg_total_relation_size(c.oid) as total_bytes
from pg_class c
where c.oid = to_regclass('public.os_subscription_activation');

select a.attname as column_name,
       format_type(a.atttypid, a.atttypmod) as column_type,
       a.attnotnull as not_null,
       pg_get_expr(d.adbin, d.adrelid) as column_default
from pg_attribute a
left join pg_attrdef d on d.adrelid = a.attrelid and d.adnum = a.attnum
where a.attrelid = to_regclass('public.os_subscription_activation')
  and a.attnum > 0 and not a.attisdropped
order by a.attnum;

select conname, contype, pg_get_constraintdef(oid) as definition
from pg_constraint
where conrelid = to_regclass('public.os_subscription_activation')
order by conname;

select mode, granted, count(*)::integer as lock_count
from pg_locks
where relation = to_regclass('public.os_subscription_activation')
group by mode, granted;

rollback;
```

Gate interpretation:

- The unqualified and public table must resolve to the same intended relation. Missing storage is an initial-install case, not evidence of zero customers; the role needs schema CREATE permission.
- For an existing table, confirm the runtime role has owner privileges. Existing source columns and generated check names must match the migration assumptions. Unexpected custom constraints or partially migrated columns require inspection before release.
- An existing paid-only table should have `amount_paid_cents > 0` under `os_subscription_activation_amount_paid_cents_check`. A previously migrated table should already have `evidence_kind`, `trial_ends_at`, and the equivalent `os_subscription_activation_evidence_check` below.
- Inspect relation size and active/waiting locks. The migration briefly requires an exclusive table lock. It uses a transaction-local two-second lock timeout and ten-second statement timeout and serializes its schema work with advisory transaction lock 730961. Failure rolls the transaction back and the signed webhook returns 503 for normal Stripe retry; it is not a successful activation.
- No catalog output or local fixture proves that this production gate has passed. Save the actual dated readback privately.

## Migration and data preservation

The existing runtime entry point `ensureSubscriptionActivationSchema()` performs the migration transactionally. It adds `evidence_kind text not null default 'paid_checkout'` and nullable `trial_ends_at timestamptz`, removes only the expected old positive-amount check, and adds the evidence-specific check:

```sql
check (
  (evidence_kind = 'paid_checkout' and amount_paid_cents > 0 and trial_ends_at is null)
  or
  (evidence_kind = 'trial_checkout' and amount_paid_cents = 0 and trial_ends_at is not null)
)
```

Existing paid amounts, identities, cancellation states and access-verification timestamps are preserved. Existing trials are not backfilled or replayed. There is no financial ledger rewrite. Future eligible live checkout events record evidence automatically through the existing signed Stripe route.

## Release and actual execution acceptance

1. Read current PR159 head and current main; inspect the diff and passing exact-head CI. Retain the production schema readback above.
2. Verify the existing live Stripe webhook endpoint targets `/api/stripe/affiliate-webhook`, is enabled, and subscribes to checkout completion/async-payment success and subscription deletion as needed. Verify configuration separately from successful deliveries. Do not create a test customer, charge, or synthetic live event.
3. Merge the reviewed PR through the existing repository release path. Verify a READY production deployment on the exact merged SHA and the expected domain. Do not manually deploy a production-bound non-main preview.
4. Apply or observe the existing bounded schema initializer only through the authorized production application path after the readiness check. The owner subscription-activation endpoint already invokes it; the Inbox GET remains read-only.
5. Read back the migrated columns/check and authenticated Inbox coverage. Existing paid records must remain unchanged; missing source evidence must not look healthy. The release is not a proven live trial capture until a genuine eligible event has arrived and its row plus stable Inbox item are read back.
6. On the next genuine eligible zero-total Swing trial, verify one `trial_checkout` row, zero amount, saved trial end, unverified setup status, and exactly one matching Inbox item. Replayed deliveries must not duplicate the row/item. Do not claim TradingView access or send an onboarding message based on the row alone.

## Rollback

Revert this collector change using the normal reviewed deployment path while retaining the already merged PR163 read-only stage. **Retain the widened evidence schema and any trial rows.** Do not restore the old `amount_paid_cents > 0` constraint, delete trial records, overwrite verification/cancellation evidence, or replay historical events. The paid-only collector continues to accept positive paid checkouts. New trial capture stops with this rollback, while the recorded evidence, legacy-compatible Inbox projection and catalog readiness endpoint remain available.

## Validation and limitations

The policy, migration and combined webhook-to-Inbox tests run offline with synthetic identities and mocked Stripe. PGlite executes the PostgreSQL schema, constraints, queries and transaction paths; its advisory lock is stubbed. These checks prove code behavior, not production role ownership, production lock contention, live webhook registration, an actual customer event, or an external access grant.

Policy tests, both SQL integration suites, existing Inbox/summary/finance/access/review suites, TypeScript, changed-file ESLint, git diff checks and a full production build passed locally. The build reports pre-existing unrelated lint warnings. The subsequent cancellation-race correction passed both capture suites, TypeScript and changed-file lint; exact CI remains a release gate. Independent review reproduced the race before the correction and found the protected ordering addresses it.

After incorporating main `44af1fe4fb11eb039e5666f781d7b6bc81c7621d`, the six policy cases, both trial integration suites, both stage1 regression suites and TypeScript passed again. An independent merge audit confirmed the readiness/Inbox implementation and stage1 tests are byte-identical to that main commit, while collector/policy behavior is unchanged from the reviewed PR159 head. Both stages' tests remain in CI. The only merge conflicts were the workflow test list and implementation ledger, and both sets of entries were retained.

The focused acceptance covers both observed zero-total trial payment-status shapes; existing paid evidence and verification preservation; repeated migration; replay deduplication; terminal-state protection; legacy reads; unavailable storage; stable expiry review; shared owner deep links; owner authentication and same-origin mutations; and finance/access/render-review regressions. Exact command results and CI/deployment receipts belong in the final run record.

Lesson: capturing an order in a separate endpoint does not ensure the owner sees a setup task. Connect the verified event to the existing attention surface, preserve its evidence limits, and validate the complete local path before calling the automation operational.
