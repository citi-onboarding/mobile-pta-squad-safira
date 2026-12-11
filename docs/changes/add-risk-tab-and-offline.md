---
change_id: add-risk-tab-and-offline
date: 2026-12-08
status: in-progress
owners: [Gabriel]
tags: [churn-risk, weekly-summary, auth, offline]
related_adrs: [ADR-0002]
openspec_change: openspec/changes/add-risk-tab-and-offline/
---

# Risk tab and the last numbers without connection (S3T13, MOB-02)

## Objective

Show the sales manager the clients at churn risk with the main reason of each, and the last numbers with the time they were fetched when the phone has no connection (PRD F16, criteria 2 and 5).

## Change made

- Tabs "Início" and "Risco" in the signed-in layout, labels only.
- New feature `churn-risk` (service, types copied from the S3T05 contract, hook, screen) and route `/risco`.
- "Clientes em risco" on "Esta semana" is a button that opens the tab; text without a calculation "O risco ainda não foi calculado.".
- `src/shared/storage/kept-numbers.ts`: the TanStack Query persister on AsyncStorage, written only for `weekly-summary` and `churn-risk`, never the session; `clearKeptNumbers()`.
- `src/shared/hooks/use-kept-query.ts`: the state both tabs render, with `offline` when a request fails by network while numbers are on screen.
- `src/shared/components/server-data-states.tsx`: loading, problem, and kept-data alerts shared by both tabs.
- `AppProviders` uses `PersistQueryClientProvider` with no validity (`maxAge: Infinity`), `gcTime: Infinity`, and `networkMode: "always"`.
- `auth`: ending the session (sign-out, 401) erases the kept numbers, and so does a startup that finds no session or another role; with no connection on startup and numbers kept, the gate opens the tabs, and the first answer from the server asks for the session again (greeting back, or sign-in on a 401).
- Review fix: a failed refresh is kept as the last numbers received, never as a failure, so a reopened app shows the numbers and not an error.
- PM review fixes (2026-12-09):
  - one session query definition (`sessionQueryOptions`) for `useSession`, `useKnownSession`, and `useIsManager`, so any refetch that finds another role erases the kept numbers;
  - sign-out and session end await the erase of the kept numbers;
  - numbers refused with 401 or 403 are not kept;
  - after an offline start, any failure of the session check (5xx, 429, network) keeps the kept numbers open instead of the connection failure screen;
  - the risk card shows "Contato em {DD/MM}: {result}" (question 20; `contato.resultado` and `contato.proximaAcao` from backend #62);
  - `KeptDataScreen` in `src/shared/components` holds the header, pull to refresh, and states of both tabs; the tabs no longer add the bottom safe area that the tab bar already keeps; the tab bar keeps React Navigation's own height and insets; `formatWeekDay` and `formatCalendarDate` share one parser.

## Resulting behavior

- The risk tab lists C9001 (Alto) and C9005 (Médio) of the seed with salesperson, last purchase, and reason; "Calculado em", the 7-day warning, never calculated, and empty states; pull to refresh.
- With no connection, each tab shows "Sem conexão. Mostrando os números de {DD/MM/YYYY HH:mm}." and its last numbers, also after the app is reopened; with nothing kept, the previous connection error.
- Signing out, a 401, or a startup with another role erases the kept numbers; the next account sees none of them.
- After an offline start, the greeting comes back once a refresh reaches the server.

## Impact

- Navigation: new route `/risco` and a tab bar in the signed-in group.
- New native dependency `@react-native-async-storage/async-storage` 2.2.0: runs in Expo Go for SDK 58; a standalone build needs a new native build.
- Security and privacy: commercial numbers stay on the phone until the session ends (ADR 0002). The session stays in the cookie store (ADR 0001).
- Web: `networkMode: "always"` makes the browser try the request when it reports being offline.

## Validations executed

- `pnpm format:check`: passed.
- `pnpm verify`: passed (typecheck, lint, 174 Jest tests in 19 suites, 33 tooling tests, OpenSpec 5/5 strict, skills check).
- `pnpm test:coverage`: 174 passed; all files 97.32% statements, 94.62% branches.
- `pnpm build`: Android, iOS, and web exported; static routes include `/risco`.
- `pnpm run doctor`: 18/20 in the cloud environment; the two failed checks need the Expo API and React Native Directory, which the environment cannot reach. To run on the developer's machine.
- Manual, web at 390 × 844 and 1280 × 900 against the local back end with the seed: the card opens `/risco`; the kept copy holds C9001 and the week and no name or session; with the API unreachable and the app reopened, both tabs show "Sem conexão. Mostrando os números de …" and the last numbers; after "Sair" the kept copy holds no number. Android: by the developer.

## Related artifacts

- Proposal, design, specs (`churn-risk`, `weekly-summary`, `auth`), and tasks in `openspec/changes/add-risk-tab-and-offline/`.
- ADR 0002, `docs/adr/0002-last-numbers-kept-on-the-phone.md`.

## Usage

Not applicable. The sales manager uses the tabs; no configuration.

## Implementation notes

- The persister is created per app mount, so its one-second write throttle never outlives a query client.
- expo-router's test renderer runs on fake timers; the session tests advance them past that throttle. After a second mount in one test the renderer does not render the next test's app, so tests that start the app again write the kept numbers first with `test/fixtures/kept-numbers.ts`, and the one restart test runs last.
- Known minor race: a write already in flight when the session ends can land after the erase; the next throttled write, about one second later, replaces it with no numbers (ADR 0002).
- Decisions for the project manager: no validity for the kept numbers (the card and the PRD set none), opening offline without the greeting until the server answers, label-only tabs, "· sem compra registrada" when the server sends no last purchase.
