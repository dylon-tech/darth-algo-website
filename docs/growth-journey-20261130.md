# Trial journey and learning delivery — November 30, 2026

Work: DA-GROWTH-20261130-WEB-v1 · Darth Algo Operations 1.2.0.

## Objective and authority

The founder approved execution of the November 30 growth priorities: improve the trial route, onboarding, authentic demonstrations, useful search content, and outcome reporting. This release implements the website and reporting portion at $0 incremental spend. It does not change offers, billing, access entitlements, social profiles, publishing approvals, or recurring schedules.

## Changes

- Homepage leads with the existing Swing trial and a real chart walkthrough, with clear renewal and trial-clock terms. The calls to action sit above the genuine chart explorer so a phone visitor can reach them early.
- Swing product page connects its existing Stripe checkout to a first-session path: username, invite-only script, and chart reading. Its exact payment link is preserved.
- Three original, indexed education guides explain TradingView setup, the real Swing dashboard/levels, and alert setup/settings snapshots. They connect to existing comparison, walkthrough, support, and product pages.
- The setup guide includes the original username example and a verified archived Invite-only dialog. The username helper now explicitly tells the reader to use their own username; the former “Copy this” badge on the brand’s example is removed.
- Support highlights the visual setup guide, missing-access help, and existing-subscriber plan-change help. The purchase-success action leads to the new guide; its optional survey and access semantics are unchanged.
- The owner Acquisition tab now exposes existing API data for tagged first-paid recurring invoices and trial-to-paid subscriptions. It keeps checkout and invoice counts separate, identifies missing/partial evidence, aggregates traffic rows by source, and does not invent a matched funnel conversion rate.
- Existing bounded observation tracking admits the three new educational routes and the fixed chart-breakdown-2026 campaign labels. No raw URL, customer identity, IP, fingerprint, new cookie, or new collector is added.

## Source evidence

Public screenshots are unchanged. Recorded examples are labeled as such. Dashboard target-status information visible after the move is explicitly separated from pre-entry information. No claim of win rate, automated execution, or individual activation is introduced.

Invite-only capture:
- Original: approved video template v16, assets/da_v8_invite_full.png.
- Capture date recorded in the source package: November 11, 2026.
- Displayed author and tool: Darth_Algo / Darth Algo Buy/Sell (Swing) Tool.
- Added native file: public/guides/tradingview-invite-only.png, 1363×936.
- Source identity is verified against the recovered template; the screenshot is not a new live capture. The guide offers the full original; layout framing only emphasizes the relevant menu.

Existing chart/username sources remain in public/indicators and public/tradingview-username-guide.jpg. No customer or financial records are stored in this repository.

Official sources reviewed November 30:
- https://www.tradingview.com/support/solutions/43000653373-why-cannot-i-use-an-invite-only-indicator/
- https://www.tradingview.com/support/solutions/43000595315-how-to-set-up-alerts/
- https://www.tradingview.com/support/solutions/43000763315-getting-started-with-technical-alerts/
- https://www.tradingview.com/support/solutions/43000595311-manage-alerts/

These support setup/access and alert behavior. Product feature explanations follow the genuine owned displays and current product data.

## Measurement

Use fixed campaign label chart-breakdown-2026 with the actual source platform. Supported content labels are context, skip, tool-fit, setup, and alerts. Existing same-tab attribution carries labels to known Stripe links without replacing existing affiliate references.

Example destination for a future approved Instagram context demonstration:
https://www.darthalgo.com/start?utm_source=instagram&utm_campaign=chart-breakdown-2026&utm_content=context

Page observations are not unique visitors. Trial starts require completed tagged checkouts with verified trial data. The first-paid metric comes from the existing complete-invoice-history logic; it is not net cash, a first-ever customer, or an account-wide count. It can overlap initial paid checkouts. Untagged and unavailable evidence stay explicit.

No future attribution, activation speed, conversion lift, or current account-wide result is claimed. The first implementation review should check functioning navigation, access timing with authorized provider records, and actual approved distribution. An outcome comparison needs sufficient dated traffic and matured trial observations; sequential comparisons are observational.

## Verification before PR

- TypeScript no-emit passed.
- Next.js production build passed, including new guide routes and existing routes. Existing unrelated warnings remain.
- Existing campaign-attribution regression passed.
- Existing acquisition-measurement regression passed, including privacy allowlists, owner/test/preview exclusion, deduplication, retention, unknown attribution and trial/payment/renewal separation.
- New growth-acquisition-ui regression passed: unknown versus observed zero, same-source aggregation, partial coverage, overlapping counts, invoice-read failure isolation, and preserved available trial records.
- Existing social-analytics UI regression passed.
- git diff --check passed.

The initial local Chromium wrapper had no installed binary. The official Playwright download returned network 403. A real desktop/mobile pixel pass remains to be completed using an accessible deployment preview; local automated pixel acceptance is not claimed.

The existing Chromium/WebKit CI browser journey now also checks all three guide routes, loaded genuine images, screenshot artifacts, 320px overflow, and the trial CTA entirely within the first viewport. For the two trial-first heroes it preserves the requirement that the real chart begins in the first screen. Execution results must be read separately from this test definition.

Preview attempts on November 30 from reviewed commit c11290b3e83e5ba36fe66b55af5aa8e4c4d34683 failed before the application build with Vercel “Resource provisioning failed,” with no build events. One bounded retry gave the same result. No production deployment, environment change, or successful visual preview is claimed from those attempts.

## Delivery and rollback

Merge/deployment receipts and preview validation must be recorded separately. Roll back the release commit if the new entry path regresses checkout navigation or the educational routes fail. Pricing, provider links, existing purchase rights, and the previous product explorer remain available and unchanged beneath this presentation update.

## Dated lesson

Observation: valuable learning and conversion components were already present, but trial entry and first-session help were scattered; an example-username badge was potentially misleading. Existing invoice outcomes were calculated but hidden from the main owner analytics view.

Action: connect existing components, clarify the username example, and expose the existing evidence with coverage limits.

Result: implementation and functional build/tests are verified; customer impact, activation timing, deployment, and visual acceptance need their own evidence. New provider readbacks, founder feedback and observed outcomes supersede the current hypotheses.

