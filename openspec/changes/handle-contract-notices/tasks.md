## 1. SDD

- [x] 1.1 Read E03, the backend and web changes `handle-contract-notices`, and `add-risk-tab-and-offline`. Write the proposal, the `contract-notices` spec, and the design.
- [x] 1.2 Run `pnpm exec openspec validate handle-contract-notices --strict`: valid.

## 2. Red

- [x] 2.1 Developer writes the tests first: the service (`GET /avisos`, `POST /contratos/{id}/aviso-tratado`); the screen (list, empty, mark, cancel, each refusal, other failure, loading, error and retry, 403, refresh, offline with and without kept notices, accessible labels); the tab label and count in the routing tests; the kept roots. Spec gap found while writing them: the shared `Button` lost its name while loading and took no longer label, so a button test for each joined the Red.
- [x] 2.2 Run them and record the expected failures. Against stubs (a screen that renders nothing, a service that rejects, a tab label with no count) and the unchanged `Button` and kept roots: `pnpm test -- src/features/contract-notices src/shared src/features/auth/__tests__/session-routing.test.tsx`, 5 suites fail and 26 of 86 tests fail on their assertions. The first run, before the stubs, failed on the missing modules; typecheck failed only on the missing `@/app/(app)/avisos`, screen, and service.

## 3. Green

- [x] 3.1 Add the `contract-notices` feature, the `/avisos` route and tab, and the kept root.
- [x] 3.2 Run the Red tests, typecheck, and lint, and record the results. Routing tests, first run: 5 of 23 failed because the tests were wrong, not the code. Opening the tab reads the notices again (the tab mounts its query), so the count and the answers of two tests now include that read. And in the tests of an offline start, a notices request that reached the server counted as the server being back; those requests now fail like the others. Then `pnpm test`: 21 suites, 208 of 208; typecheck and lint pass.

## 4. Refactor

- [x] 4.1 Improve without changing behavior; rerun the affected tests. None needed: the feature follows `churn-risk` and the shared states.

## 5. Consolidation

- [x] 5.1 Review with `/citi-review-change` and fix the findings with tests.
  - R1–R7 hold. The layout only passes the feature's tab label to the tab; there is no fetch outside the service and no literal color; the feature has its `__tests__`.
  - Finding, fixed: under coverage, the screen file's first test timed out at 5 s on its cold first render. It now has its own 15 s limit with the reason in a comment.
- [x] 5.2 Run `pnpm format:check`, `pnpm verify`, `pnpm test:coverage`, and `pnpm build` (new route), and record the results. `pnpm run doctor` is not needed: no dependency or `app.json` change. Format passes; `verify` 208 of 208, tooling 41 of 41, OpenSpec 6 of 6; coverage 208 of 208 (98.2 / 95.66 / 96.32 / 98.61); `build` exports `/(app)/avisos`.
- [x] 5.3 Write `docs/changes/handle-contract-notices.md` and evaluate an ADR. Written. ADR not needed: it reuses ADR 0002 with one more kept root.

## PM review (11/12)

- [x] Spec first: other contracts cannot be marked while one mark is in progress, and the refusal message stays when no notice is left. Red: 2 failures. Green: "Marcar como tratado" is disabled while pending (`onAsk` skips the reset of a mark in flight), and the empty list keeps the error banner above "Nenhum aviso pendente.". `pnpm verify`: 210 tests.
