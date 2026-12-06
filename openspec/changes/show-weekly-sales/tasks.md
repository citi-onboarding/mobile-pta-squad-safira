# Tasks

## 1. SDD

- [x] 1.1 Write the proposal and the `weekly-summary` delta (sales of the week, sales gauge, and sales by salesperson, renamed from revenue), after question 16 and the backend change `report-weekly-sales`.
- [x] 1.2 Run `openspec validate show-weekly-sales --strict`. 2026-12-06: valid.

## 2. Red

- [x] 2.1 Update `weekly-summary-screen.test.tsx` to the server's `vendasCentavos` fields and the new texts, and run it to confirm it fails for the expected reason. 2026-12-06: 22 failed, 10 passed ("Unable to find an element with text: Vendas da semana · 30/11 a 06/12"; the screen still read `faturamentoCentavos`).

## 3. Green

- [x] 3.1 Update `types.ts`, `weekly-summary-screen.tsx`, `revenue-gauge.tsx` (label), and the shared fixture `test/fixtures/weekly-summary.ts` until the tests pass. 2026-12-06: 32 passed.
- [x] 3.2 Refactor: rename the gauge to `SalesGauge` (`components/sales-gauge.tsx`, `utils/sales-gauge.ts`, `__tests__/sales-gauge.test.ts`) and the comments and test names to sales, with no change in behavior.

## 4. Consolidation

- [x] 4.1 Run `pnpm format:check`, `pnpm verify`, and `pnpm test:coverage`, and record the results. 2026-12-06: `format:check` passed; `verify` passed (136 tests, OpenSpec 4/4, skills check); `test:coverage` 136 passed. Before 4.4, which added one test.
- [x] 4.2 Write `docs/changes/show-weekly-sales.md`.
- [x] 4.3 Restore the Expo Router document assets required to load the web app. The static export opened blank before the fix. After the fix, Expo exported Android, iOS, and web, and Chrome rendered the weekly sales summary at 390 × 844 and 1280 × 900 with simulated API responses.
- [x] 4.4 Address review findings. Cover the negative prior-week total in the specification and screen test, then show the matching comparison message. Add a rendered HTML regression test for the Expo Router stylesheet and client script.
- [x] 4.5 Address the code review of 2026-12-06: the proposal lists the negative previous-week message and the web document fix, and the `design-system` delta adds "Web document loads the app", covered by `tests/tooling/web-document.test.mjs`.
