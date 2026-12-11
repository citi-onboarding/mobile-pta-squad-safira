## Why

Fernanda, the sales manager, follows the sales team away from the office. The app shows only "Esta semana" (MOB-01 and S3T02): she cannot see which clients are at churn risk and why (PRD F16, criterion 2), and with no connection it shows no numbers at all (PRD F16, criterion 5). The portal server now lists the clients at risk (`GET /clientes-em-risco`, S3T05, backend change `add-churn-risk-list`, merged), so task S3T13 (MOB-02) brings that list to the app and keeps the last numbers on the phone.

## What Changes

- A tab bar with "Início" (the weekly summary) and "Risco" for the signed-in sales manager.
- New "Risco" tab: one entry per client at high or medium risk from the portal server, with the band, the client, the salesperson's first name, the last purchase, the main reason, and "Contato atrasado"; the calculation date, and the states for a risk never calculated, a calculation older than 7 days, and an empty list; pull to refresh.
- "Clientes em risco" on "Esta semana" opens the "Risco" tab when touched, and its text without a calculation becomes "O risco ainda não foi calculado.", the portal's text.
- The last answer of the weekly summary and of the risk list is kept on the phone with the time it was fetched. With no connection, each tab shows "Sem conexão. Mostrando os números de {dd/mm/aaaa hh:mm}." and its last numbers. With nothing kept, the current connection error stays.
- The app opens with no connection when numbers are kept, so the last numbers show after the app is closed and reopened offline.
- Signing out, or a session that ends (401), erases the kept numbers.
- New native dependency `@react-native-async-storage/async-storage` and the TanStack Query persister packages.

## Capabilities

### New Capabilities

- `churn-risk`: the "Risco" tab with the clients at churn risk of the latest calculation, and its offline numbers.

### Modified Capabilities

- `weekly-summary`: "Clients at churn risk" (opens the tab, new text without a calculation), "Pull to refresh", and "Loading, error, offline, and access-denied states" (offline with kept numbers), plus the added "Last numbers without connection". The capability comes from the active change `add-manager-sign-in-and-weekly-summary`, modified by `show-weekly-sales`; both must be archived before this one.
- `auth`: "Session restored on startup" (opens with no connection when numbers are kept) and "Sign-out" (erases the kept numbers), plus the added "Kept numbers erased when the session ends". From the active change `add-manager-sign-in-and-weekly-summary`.

## Impact

- Navigation and deep links: the signed-in group gets a tab bar; new route `/risco`. `/` stays the weekly summary.
- API contract: reads `GET /clientes-em-risco` with no query parameter, as published by the backend change `add-churn-risk-list` (OpenAPI `ChurnRiskList`). No contract change.
- Environment: none.
- Security and privacy: business numbers of DistriLux (weekly sales, clients at risk) are kept in the app's storage (AsyncStorage) until sign-out or the end of the session. The session stays only in the device's cookie store (ADR 0001); it is never written to AsyncStorage. ADR 0002 records the decision.
- Accessibility: every state has an accessible role and label; the tab bar respects the safe-area insets (D10).
- Native build: **required**. `@react-native-async-storage/async-storage` is a native module. It is part of Expo Go for SDK 58, so the change runs in Expo Go, but a standalone build needs a new native build. Installed with `pnpm exec expo install`, pinned exactly (D8).
- Documentation: ADR 0002, change summary at consolidation.

## In scope

- Tab bar, "Risco" tab, tap from "Clientes em risco", offline numbers for both tabs, erasing on sign-out and session end, tests, ADR 0002, change summary.

## Out of scope

- The "Avisos" tab and "Marcar como tratado" (E03).
- Recording a contact ("Marcar contato") or opening a client's details in the app.
- Filters by salesperson or segment in the app.
- Detecting connectivity before a request (NetInfo).
