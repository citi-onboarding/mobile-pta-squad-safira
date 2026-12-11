## Why

Two of DistriLux's six contracts passed their notice deadline unnoticed, because Fernanda, the sales manager, has to remember to open the contract list. E03 (US-022, US-017; formerly MOB-03) shows her the contracts that need a decision and the orders stuck with finance on the phone too, and lets her mark a contract notice as handled from there. The backend change `handle-contract-notices` adds `GET /avisos` and `POST /contratos/{id}/aviso-tratado`; the portal reads the same notices.

## What Changes

- A third tab "Avisos ({n})" for the signed-in sales manager, where {n} counts the contracts and the orders together; "Avisos" with no number when there are none or they are not loaded yet.
- The tab lists the contracts that need notice, each with "Marcar como tratado" and a confirmation in place, and the orders waiting for finance for more than one business day, with "Há mais de 1 dia útil".
- A notice marked on the phone is handled for the portal too, since both read the same server.
- Empty state "Nenhum aviso pendente.", pull to refresh, and, with no connection, the last notices with the time they were fetched (the MOB-02 pattern, ADR 0002). Signing out or a session that ends erases them with the other kept numbers.

## Capabilities

### New Capabilities

- `contract-notices`: the notices tab, its count, marking a contract notice as handled, and its offline copy.

### Modified Capabilities

None. The tab bar gains a third tab; the "Início" and "Risco" requirements do not change.

## Impact

- **Navigation and deep links:** new tab and route `/avisos` in the signed-in group. `/` and `/risco` do not change.
- **API contract:** reads `GET /avisos` and calls `POST /contratos/{id}/aviso-tratado` with no body, as published by the backend change `handle-contract-notices` (OpenAPI `Notices`, `ContractNoticeProblem`). The app needs that backend deployed.
- **Requests:** the notices are read as soon as the manager is signed in, for the count on the tab.
- **Environment:** none.
- **Security and privacy:** the notices (contract numbers, client names, order totals, salesperson names) join the business numbers kept on the phone under ADR 0002, erased on sign-out and on 401. No session data is written.
- **Accessibility:** the tab, each notice, and each action have an accessible role and label; the count is read as words.
- **Native build:** not required. JavaScript only: no new dependency, permission, or `app.json` change.
- **Documentation:** this change and `docs/changes/handle-contract-notices.md`.

## In scope

- The "Avisos ({n})" tab, its list, "Marcar como tratado" with confirmation and refusal messages, empty, loading, error, access-denied, and offline states, pull to refresh, tests.

## Out of scope

- Opening an order or a contract from the app (the app has no order or contract screen).
- Marking an order as handled: an order leaves the list when finance decides.
- Push notifications.
- The "Avisos tratados" history (portal only).
