# Tasks

## 1. SDD

- [x] 1.1 Write the proposal, the design, and the deltas for `churn-risk` (new), `weekly-summary`, and `auth`, from the card S3T13 (MOB-02), the PRD F16, and the backend contract `add-churn-risk-list`.
- [x] 1.2 Write ADR 0002 (last numbers kept on the phone) and add it to the ADR index.
- [x] 1.3 Run `openspec validate add-risk-tab-and-offline --strict`.

## 2. Red (developer writes the tests first)

- [x] 2.1 Install `@react-native-async-storage/async-storage` with `pnpm exec expo install` (2.2.0, the SDK 58 version) and the two persister packages at `5.107.1`, pinned exactly, so the tests can mock the native module. Add the AsyncStorage mock to `test/setup.ts` and the fixture `test/fixtures/churn-risk.ts` (C9001 high and C9005 medium, as the backend seed).
- [x] 2.2 Write `churn-risk` tests: service URL, the list with band, client, salesperson, last purchase, reason and "Contato atrasado", the salesperson without a portal user, no last purchase, "Calculado em", older than 7 days, never calculated, empty, loading, server error and retry, offline with nothing kept, 403, pull to refresh, refresh failure, offline with a kept list, accessibility.
- [x] 2.3 Update `weekly-summary` tests: "Toque para ver o motivo de cada um" and the tap opening the risk tab, "O risco ainda não foi calculado.", offline with kept numbers, refresh offline.
- [x] 2.4 Write the tests of the shared offline hook and of the kept-numbers storage (only the numbers are written, erased at once).
- [x] 2.5 Write `auth` tests: sign-out erases the kept numbers, a 401 erases them, another account sees none, startup offline with and without kept numbers.
- [x] 2.6 Write the tab bar test (both tabs after sign-in, touching "Risco").
- [x] 2.7 Run the new tests and confirm they fail on the assertions. 2026-12-08: 35 failed, 135 passed. The new screens and the storage are empty stubs, so the screens fail on "Unable to find an element", the persistence on `Received has value: null`, the service and `clearKeptNumbers` on "Not implemented yet."; `tsc` fails only on the new `onOpenRisk` prop.

## 3. Green

- [ ] 3.1 Moved to 2.1.
- [x] 3.2 Implement the kept-numbers storage and the shared offline hook in `src/shared/`, and mount the persister in `AppProviders` (`networkMode: "always"`).
- [x] 3.3 Implement the `churn-risk` feature and the route `risco.tsx`, the tabs in `(app)/_layout.tsx`, and `onOpenRisk` in the weekly summary.
- [x] 3.4 Implement erasing on session end and the offline startup in `auth`.
- [x] 3.5 Run the tests until they pass. 2026-12-08: 170 passed (19 suites). Three test fixes on the way, with no change in what they check: the provider test compares the fetch time it saw instead of freezing `Date.now` (a frozen clock stops the persister's one-second throttle); the session tests advance the fake timers of expo-router's test renderer past that throttle; the restart test runs last, because after a second mount in one test the renderer does not render the next test's app, and "another account" signs in on the same mount. The persister is created per app mount so its throttle never outlives a query client.

## 4. Refactor

- [x] 4.1 Improve structure and names with no change in behavior; rerun the tests. 2026-12-08: the loading, problem, and kept-data alert blocks both screens repeated moved to `src/shared/components/server-data-states.tsx`; import order in `session-gate.tsx`. 170 passed.

## 5. Consolidation

- [x] 5.1 Run `pnpm format:check`, `pnpm verify`, `pnpm test:coverage`, `pnpm build`, and `pnpm run doctor`, and record the results. 2026-12-08: format passed; verify passed (170 Jest, 33 tooling, OpenSpec 5/5); coverage 97.21% statements; build exported the three platforms; doctor 18/20 here, the two failed checks need the Expo API (no network in the cloud environment), to run on the developer's machine. The type-scale tooling test caught a literal font size in the tab bar, now read from the tokens.
- [x] 5.2 Check by hand on the web at 390 × 844 and desktop size against the local back end (seed C9001 and C9005), with the network cut; Android on a device by the developer. 2026-12-08: web passed at both sizes (see the change summary); Android pending with the developer.
- [x] 5.3 Write `docs/changes/add-risk-tab-and-offline.md`.

## 6. Review fixes (2026-12-08)

- [x] 6.1 SDD: the specs cover a failed refresh never kept as a failure, erasing the kept numbers when the startup finds no session or another role, and the greeting once the connection is back after an offline start.
- [x] 6.2 Red: `app-providers.test.tsx` (a failed refresh is restored as an error), `session-routing.test.tsx` (kept numbers written before the start with `test/fixtures/kept-numbers.ts`, so no test mounts the app twice; another role leaves the numbers; no greeting after the connection is back). 3 failed, 47 passed in those suites, on the assertions.
- [x] 6.3 Green: the persister keeps every query as the last numbers received (`success`, no error); the session query erases kept numbers when the startup finds another role; the first server answer after an offline start asks for the session again. The provider test checks the stored state in one mount and runs before the restart test, since a second mount breaks the next test. 174 Jest tests pass.
- [x] 6.4 Gates again: format:check passed; verify passed (174 Jest, 33 tooling, OpenSpec 5/5); coverage 97.32% statements; build exported Android, iOS, and web; doctor 18/20 in the cloud (the same two checks need the network). Bundle and pull request description updated.
