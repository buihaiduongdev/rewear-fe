# Payment flow hardening

Integration update (2026-11-30): PayOS is the only visible online payment option; COD, wallet and coins remain. The previous MoMo-capable client is not exposed as a payment choice. Align requests/balances with the backend's unified flow: no mode property for coin selection, wallet reserve, payouts, public reviews or return labels. Obsolete manual COD reconciliation endpoints are no longer called from the Admin settings page; policy settings remain available.

Approved scope: retain MoMo/PayOS/COD/Wallet/Coins on current main; integrate the safety behavior discussed with Tâm, without publishing or transferring money.

Architecture: shared account-scoped payment session/request storage and provider URL validation; a checkout hook that resumes unresolved payments; one authenticated result/cancel status flow. Server status alone establishes success/failure. Local fonts preserve the existing design.

## Tasks

- [x] Write and run failing regressions for account isolation, storage failure, provider URL validation and stable request IDs; implement shared helpers.
- [x] Write and run failing result/cancel regressions; implement account-keyed server verification, finite polling, manual reconcile and settlement cache refresh.
- [x] Write and run failing checkout regressions for lost responses, simultaneous clicks, price changes, expiry, and unresolved attempts; preserve COD/wallet/coins and prevent overlapping mutations.
- [x] Restore original local fonts and licenses from the preserved PayOS branch, using shared font configuration across all existing entry points.
- [x] Run focused/full tests, TypeScript, ESLint and production build; review; document remaining runtime integration limits.

Review focus: never infer payment outcome from redirect parameters; never create a replacement while prior outcome is unknown; never redirect without persisted buyer context; do not permit changing financial selection while capture is unresolved; never silently accept a changed server amount.

Publication verification (2026-11-29): full local tree including the already-published shop/chat changes passes 38 Vitest files / 218 tests, TypeScript, ESLint and Next production build (38 pages). This payment/refund/font PR is stacked on FE #32; it does not merge that PR. User-reported successful PayOS capture was inspected read-only when diagnosing the callback ID issue; no new live payment or refund was created for publication. Provider failure/cancel/expiry and refund resolution remain verified through automated tests rather than a new live provider transaction.

Live PayOS/GHN integration remains dependent on configured services and connected pickup locations. Automated tests use mocked gateways; no real transfer is executed.

## Verification and recovery

33 Vitest files / 159 tests passed, along with TypeScript noEmit, full ESLint and the Next.js production build. Browser inspection confirmed that a forged `status=PAID` on the cancel URL does not bypass sign-in/server verification.

For a first create request, known pre-submission validation/conflict responses or the backend's explicit disabled-gateway response permit changing method. An earlier lost response stays unresolved even when its replay is rejected: retry the same request after restoring service/access, rather than submitting another payment.

Account-scoped session storage supports return in the same tab/session. Legacy unscoped storage and a fresh browser without context cannot prove ownership or outcome; use authenticated order lookup. Storage failure prevents external redirect. No secrets, environment values or database data were changed.

## PayOS return ID correction

PayOS appends `id` as its payment-link identifier, not Rewear's payment UUID. Never use it in `/payments/:id`, add UUID separators to it, or relax backend UUID validation. Only an explicit valid internal `paymentId` or the current account's stored internal UUID may identify the request; authenticated backend status remains authoritative.

The user exercised a successful PayOS payment. Read-only checks confirmed PAID and its linked order; a provider ID reproduced HTTP 400 UUID validation while the internal UUID returned HTTP 200 PAID. Regression coverage now totals 33 files / 162 tests. This verifies the reported return-path bug, not all refund, late-payment or COD scenarios. No new transfer or payment attempt was initiated to debug it.

Reference: https://payos.vn/docs/du-lieu-tra-ve/return-url/
