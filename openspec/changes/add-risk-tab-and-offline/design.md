## Context

See `proposal.md` (Why). The app has one screen, "Esta semana", inside the signed-in group `(app)`, under the header with the greeting and "Sair". Server data lives in TanStack Query (`5.107.1`): the session is the query `["auth", "session"]`, the summary `["weekly-summary"]`. The HTTP client turns every failure into `HttpError`; status `0` means the request never reached the server. `useWeeklySummary` reports "offline" only when no numbers are on screen; with numbers, a failure is `refreshFailed`. The session gate asks `GET /auth/me` before any route and, with no connection, shows the connection error. Signing out and a 401 remove every non-session query (`endSession`). There is no icon library.

The server contract is `GET /clientes-em-risco` from the backend change `add-churn-risk-list` (OpenAPI `ChurnRiskList`, `ChurnRiskListItem`): the sales manager sees every portfolio; `calculadoEm` is null when no risk was ever calculated.

## Goals / Non-Goals

**Goals:**

- Follow the card S3T13 and the PRD F16 (criteria 2 and 5) with the smallest change that meets the card's "Pronto quando".
- Keep R1–R7: routes only declare navigation; the offline logic used by both features lives in `src/shared/`.
- Make every scenario testable by faking only `fetch` and the AsyncStorage native module.

**Non-Goals:**

- Connectivity detection (NetInfo) or background sync.
- Recording a contact or filtering in the app.

## Decisions

### D1. Tabs from Expo Router in the signed-in layout

`src/app/(app)/_layout.tsx` keeps `ManagerHeader` above `Tabs` with two screens, `index` ("Início") and `risco` ("Risco"). The tab bar takes the bottom safe-area inset (D10 of the repository). The card names no icon and the app has no icon library, so the tabs show labels only: no new dependency.

- Rejected: an icon library (`@expo/vector-icons`). A new dependency for a choice the card does not make.

### D2. Feature `churn-risk`

`services/churn-risk-service.ts` calls `httpClient.get("/clientes-em-risco")` with no filter; `types.ts` copies `ChurnRiskList` and `ChurnRiskListItem` from the contract (no Zod, as `weekly-summary`); `hooks/use-churn-risk.ts` holds the query `["churn-risk"]`; `components/churn-risk-screen.tsx` renders. The route `src/app/(app)/risco.tsx` only renders the screen.

- Salesperson: `firstName(vendedorNome ?? codigoVendedor)` (card: without `vendedorNome`, `codigoVendedor`).
- Last purchase: `ultimaCompraEm` is a calendar date (`YYYY-MM-DD`), formatted from the string, as `formatWeekDay` does, so no time zone moves it. The contract allows null; the card does not say what to show, so the line reads "· sem compra registrada" (decision for the project manager).
- "More than 7 days": `Date.now() - Date.parse(calculadoEm) > 7 × 24 h`. The app has no server time; the phone's clock is the only reference.

### D3. Touching "Clientes em risco" opens the tab

`weekly-summary` cannot import `churn-risk` (R2), and `src/app/` holds navigation only (R1). The screen takes an `onOpenRisk` callback; the route `src/app/(app)/index.tsx` passes `() => router.navigate("/risco")`. The card becomes a pressable with `accessibilityRole="button"`.

### D4. Numbers kept by the TanStack Query persister on AsyncStorage

As the card asks: `@react-native-async-storage/async-storage` (`2.2.0`, the version Expo SDK 58 lists, installed with `pnpm exec expo install`), `@tanstack/react-query-persist-client` and `@tanstack/query-async-storage-persister` at `5.107.1`, the version of `@tanstack/react-query`. `AppProviders` uses `PersistQueryClientProvider`, so queries wait until the cache is restored before they fetch.

- Only the queries `["weekly-summary"]` and `["churn-risk"]` with data are written (`dehydrateOptions.shouldDehydrateQuery`). The session query is never written (ADR 0001, card: "Só os números vão para o AsyncStorage, nunca a sessão").
- The kept data keeps `dataUpdatedAt`, which is "the time it was fetched".
- `maxAge`: the card and the PRD do not set a validity; the PRD asks for "os últimos dados armazenados". The numbers are kept until sign-out or the end of the session, not 24 hours (the library's default). Decision for the project manager, recorded in ADR 0002. `gcTime` follows, so a restored query is not collected.
- `buster`: a fixed version string in the persister module. Changing a kept type means changing it, which drops the old cache.
- The persister and `clearKeptNumbers()` live in `src/shared/storage/` so `auth` can erase the cache (R2, R4) and `providers` can mount it.

- Rejected: writing each answer by hand into AsyncStorage. The card names the persister, and it already keeps the fetch time.

### D5. "Sem conexão" in `src/shared/`

A hook in `src/shared/hooks/` reads a query result and returns the state both tabs render: `offline` (the last fetch failed with status 0 and data is on screen), `fetchedAt`, `problem` (`offline` / `access-denied` / `error` only when there is no data), and `refreshFailed` (a server answer failed with data on screen). Each feature hook passes its query through it; each screen shows "Sem conexão. Mostrando os números de {formatDateTime(fetchedAt)}." as an `ErrorBanner`.

### D6. Same failure on the web

On the web, TanStack Query pauses a query while `navigator.onLine` is false, so the request never fails and the screen would wait forever. The app sets `networkMode: "always"`: every platform tries the request and gets the same status 0.

### D7. Opening offline with kept numbers

The session gate shows the connection error before any route. To meet "liga o modo avião, fecha e abre o app e vê os últimos números", when `GET /auth/me` fails with status 0 and the cache holds a kept query with data, the `auth` feature treats the person as the sales manager of the kept numbers and opens the tabs, with no greeting (the name is not kept). This is safe enough because the numbers are erased on sign-out and on any 401: numbers exist only when the last person in the app was a sales manager whose session did not end. The next request that reaches the server confirms the session; a 401 erases the numbers and opens the sign-in. The `auth` check reads the query cache generically (any non-session query with data) and never imports another feature.

- Rejected: keeping the name and role with the numbers to keep "Olá, Fernanda". The card says only the numbers go to AsyncStorage.
- Rejected: leaving the gate as it is. The card's "Pronto quando" would fail.

### D8. Erasing the kept numbers

`endSession` (sign-out, a 401) already removes every non-session query; it now also calls `clearKeptNumbers()`, which removes the persisted client immediately, so a later save cannot be skipped by the persister's throttle if the app closes right after.

## Risks / Trade-offs

- [Kept business numbers on a lost phone, until the next request reaches the server] → erased on sign-out and on any 401; the session cookie expires in 8 hours without use, so the first request with a connection ends it. Recorded in ADR 0002.
- [A native dependency in a template-derived app] → AsyncStorage is part of Expo Go for SDK 58; a standalone build needs a new native build, said in the proposal and the pull request; `pnpm run doctor` checks the version.
- [The phone's clock decides "more than 7 days"] → a wrong clock can show or hide the warning; the date itself always comes from the server.
- [Offline start with no greeting] → the greeting comes back after the next sign-in; the header keeps "Sair".

## Migration Plan

JavaScript and one native module already in Expo Go. Rollback: revert the change; the kept cache is ignored by an app without the persister.
