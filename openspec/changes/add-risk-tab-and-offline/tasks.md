# Tasks

## 1. SDD

- [x] 1.1 Write the proposal, the design, and the deltas for `churn-risk` (new), `weekly-summary`, and `auth`, from the card S3T13 (MOB-02), the PRD F16, and the backend contract `add-churn-risk-list`.
- [x] 1.2 Write ADR 0002 (last numbers kept on the phone) and add it to the ADR index.
- [x] 1.3 Run `openspec validate add-risk-tab-and-offline --strict`.

## 2. Red (developer writes the tests first)

- [ ] 2.1 Add the AsyncStorage mock to `test/setup.ts` and the fixture `test/fixtures/churn-risk.ts` (C9001 high and C9005 medium, as the backend seed).
- [ ] 2.2 Write `churn-risk` tests: service URL, the list with band, client, salesperson, last purchase, reason and "Contato atrasado", the salesperson without a portal user, no last purchase, "Calculado em", older than 7 days, never calculated, empty, loading, server error and retry, offline with nothing kept, 403, pull to refresh, refresh failure, offline with a kept list, accessibility.
- [ ] 2.3 Update `weekly-summary` tests: "Toque para ver o motivo de cada um" and the tap opening the risk tab, "O risco ainda não foi calculado.", offline with kept numbers, refresh offline.
- [ ] 2.4 Write the tests of the shared offline hook and of the kept-numbers storage (only the numbers are written, erased at once).
- [ ] 2.5 Write `auth` tests: sign-out erases the kept numbers, a 401 erases them, another account sees none, startup offline with and without kept numbers.
- [ ] 2.6 Write the tab bar test (both tabs after sign-in, touching "Risco").
- [ ] 2.7 Run the new tests and confirm they fail on the assertions.

## 3. Green

- [ ] 3.1 Install `@react-native-async-storage/async-storage` with `pnpm exec expo install` and the two persister packages at `5.107.1`, pinned exactly.
- [ ] 3.2 Implement the kept-numbers storage and the shared offline hook in `src/shared/`, and mount the persister in `AppProviders` (`networkMode: "always"`).
- [ ] 3.3 Implement the `churn-risk` feature and the route `risco.tsx`, the tabs in `(app)/_layout.tsx`, and `onOpenRisk` in the weekly summary.
- [ ] 3.4 Implement erasing on session end and the offline startup in `auth`.
- [ ] 3.5 Run the tests until they pass.

## 4. Refactor

- [ ] 4.1 Improve structure and names with no change in behavior; rerun the tests.

## 5. Consolidation

- [ ] 5.1 Run `pnpm format:check`, `pnpm verify`, `pnpm test:coverage`, `pnpm build`, and `pnpm run doctor`, and record the results.
- [ ] 5.2 Check by hand on the web at 390 × 844 and desktop size against the local back end (seed C9001 and C9005), with the network cut; Android on a device by the developer.
- [ ] 5.3 Write `docs/changes/add-risk-tab-and-offline.md`.
