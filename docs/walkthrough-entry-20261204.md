# A clearer path from the link hub to the Swing trial

DA-WALKTHROUGH-ENTRY-20261204-v1. Darth Algo Operations 1.2.0.

## Purpose and change

The link hub placed its free chart walkthrough after a featured product checkout. On the walkthrough page, visitors reached the existing Swing trial and setup links only after the checklist and community section. This change makes those existing next steps easier to find.

`/links` now has a compact, text-only walkthrough card immediately after the brand block. It introduces the recorded Swing context, stop and target example and links to `/start`, with no signup required. Existing product cards and checkout destinations remain available. The access sentence now reads: “Access is processed using your exact TradingView username.”

`/start` places its existing trial and returning-customer setup section immediately after the interactive walkthrough. The section is moved intact, preserving the trial price and terms, support and setup links, disclosures and community attribution. No offer, checkout behavior, product entitlement, data collection or backend changes are included.

## Verification and release

Use the existing campaign-attribution and acquisition-measurement checks, changed-page lint, production build and `scripts/product-first-browser.mjs`. The browser script uses a local server, blocks external navigation and writes, captures the link-hub phone screen, and checks narrow-screen overflow and existing attribution/checkout paths. Review the first phone screen and the walkthrough-to-trial ordering. No new test suite is needed for these content moves.

Local campaign-attribution and acquisition-measurement checks, changed-page ESLint, diff checks and the production build passed. The build's existing unrelated image and unused-variable warnings remain. Phone layout verification uses the existing CI browser run and its screenshot artifact; it is separate from a live-site browser check.

Record actual test, review, CI and deployment receipts in the pull request. A prepared page change is not a production release or a measured increase in customers. Release through the reviewed main branch, confirm the exact merged SHA reaches a READY production deployment, then read the public pages and links.

Rollback is an application revert of the two page changes. No database or provider rollback is required.
