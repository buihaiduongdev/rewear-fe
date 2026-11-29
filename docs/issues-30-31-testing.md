# GitHub issues 30 and 31

References: https://github.com/buihaiduongdev/rewear-fe/issues/30 and https://github.com/buihaiduongdev/rewear-fe/issues/31. All three attached screenshots were opened and visually inspected.

Scope and approach:
- Reuse the chat context changes from unmerged PR29 locally, without merging it remotely. Product context uses fetched cover media and the existing ProductPhoto fallback; no product/order identifiers are sent as chat message attachments to the simplified backend.
- Add canonical followed-shop list and follow state/mutation routes to the existing backend service, retaining legacy routes. Refresh only the follow paths in the OpenAPI snapshot and run Orval.
- Share account-scoped follow state between product/shop/list, add an account entry and private paginated followed-shop page with open/unfollow/loading/empty/error states.
- Reuse the report form for a fixed SHOP target in the storefront header; keep product reporting compatible.
- Remove the storefront Verified badge and display accurate review counts including zero; do not invent a zero on request failure.

Checks: failing regressions then targeted/full tests, API contract generation, TypeScript/lint/build, read-only review, and browser desktop/mobile checks. Preserve existing local payment/refund/GHN changes. No remote PR merge, issue closure or publication without a later request.

Implemented locally:
- Chat PR29 behavior integrated; real `coverUrl` rendered with missing/broken-image fallback. Context caches and workspace state are isolated by account. Mobile input/card sizing fits a 390px viewport.
- `/account/followed-shops` lists the authenticated user's shops, supports pagination/open/unfollow, and shares follow-state cache with shop/product controls. Guest/loading/error/empty and last-page removal states covered.
- Canonical authenticated backend routes reuse the existing follow service. Legacy routes remain. Only Follow Shop OpenAPI paths were refreshed; Axios/React Query/Zod outputs regenerated without payment contract changes.
- Storefront shop reporting uses actual SHOP ID and correct sign-in callback; existing product reports remain supported. Review counts include zero and the storefront Verified badge is removed.

Verification (2026-11-29):
- Frontend full Vitest suite, TypeScript, ESLint and production build run; final counts recorded in AI_USAGE_LOG.md.
- Backend 64 unit suites / 361 tests pass; TypeScript, Oxlint and Nest build pass. Dedicated database e2e execution remains blocked by PostgreSQL authentication and unavailable Redis in the test environment. Added auth/privacy/pagination cases are not claimed as executed.
- Browser seed account: actual follow/unfollow/list synchronization, authenticated shop report dialog (opened without submitting a test report), actual fetched product photo in chat, zero-review storefront/product summaries. Desktop 1280px and mobile 390px checked; chat/shop/list do not overflow horizontally. No payment/refund action executed.
- Read-only review found missing account scoping in private order-context cache; regression reproduced it before the fix. Duplicate mutation toasts were also removed.

Publication verification (issue-only snapshots, excluding earlier payment/admin/GHN work):
- FE: 32 files / 113 tests pass; TypeScript and full ESLint pass. Snapshot build with webpack reaches the pre-existing `next/font/google` imports and fails because outbound font downloads are blocked. Default Turbopack also cannot traverse the snapshot's external node_modules junction; no production configuration was changed to work around the temporary review directory. Full local tree with the separate local-font changes passed its production build earlier.
- BE: 63 suites / 353 tests pass; TypeScript, Oxlint and Nest build pass.
- The FE change includes the local integration of PR29 and should be reviewed alongside it; it does not merge or close PR29 remotely. Backend canonical routes must be deployed with this frontend.
