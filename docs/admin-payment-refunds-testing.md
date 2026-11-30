# Admin late-payment refund workspace

Scope: `/admin/refunds`, using the existing authenticated admin list/resolve endpoints. Keep dispute refunds and seller payouts separate. Reuse current admin UI and navigation.

The list supports server state filtering and refresh, error/loading/empty states, references, provider, amount and resolution history. Only REVIEW_REQUIRED exposes resolution in this UI; QUEUED/UNKNOWN remain with reconciliation and COMPLETED cannot be submitted again.

Resolution methods follow current backend behavior: CREDIT_WALLET credits the buyer's refund wallet; MANUAL_TRANSFER records a transfer already completed externally. The backend now has one unified wallet balance, without EVIDENCE/SIMULATION accounts. No banking transfer is initiated by the page. Manual resolution requires a note or bank reference as specified by backend. Admin sees full refund amount and identifiers before confirming.

Implementation plan:

- [x] Add typed, validated API boundary and form schema matching backend payment schemas; test malformed responses and manual-reference rules.
- [x] Add list/filter/detail/resolution UI, account-scoped queries and admin-only fetch/mutation guards; test state, retries, duplicates, account changes and failed resolutions.
- [x] Add Refunds to existing admin navigation variants; verify no existing links disappear.
- [x] Run focused/full tests, TypeScript, lint/build and code review. No live refund operation during verification.

Verification: 36 Vitest files / 201 tests pass; TypeScript noEmit, full ESLint and production build pass. Read-only review found no Important/Critical issues in scope. Browser QA signed in as seed Admin and verified the live empty review queue plus the 390x844 layout. Dialog/actions use mocks in tests; no real refund was resolved. The backend currently lists at most 100 records for a selected state, and this limit is shown in the UI.
