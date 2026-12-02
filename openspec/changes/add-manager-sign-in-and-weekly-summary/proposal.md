## Why

The manager app still opens the boilerplate example screen. The sales manager (Fernanda) needs to check the week's numbers away from the office without opening the portal on a computer (US-016). The back end already signs people in (BACK-01) and the sales dashboard contract is published (BACK-09, `GET /painel/semana`), so this change (backlog task MOB-01) gives the app its first real screens: sign-in for the sales manager and the summary of the current week.

## What Changes

- Sign-in with the same email and password as the portal. Only the sales manager (`GERENTE`) gets in: any other role is signed out right away and sees "Acesso só para a gerência." (US-016).
- The session is the portal's HttpOnly session cookie, kept by the phone. The app stays signed in after it is closed and reopened, until the session expires (8 hours without use), and the person can sign out.
- The "Esta semana" summary, read from the portal server (never from the ERP, RN-14): revenue of the week against the previous week (RN-17), clients with overdue receivables, clients at churn risk, revenue by salesperson, and the time of the last ERP sync.
- The semicircular revenue gauge of the visual proposal shown to the client, approved by the squad manager on 01/12.
- Pull to refresh, which fetches the numbers from the portal server again and shows the time of the last fetch.
- Loading, error with retry, offline, and access-denied states.
- Money and date-time formatters equal to the portal's (`R$ 1.234,56`, America/Recife).
- `@tanstack/react-query` for the session and the summary, as in the portal.
- **BREAKING (template code):** the boilerplate `example` feature and its route are removed.
- `.env.example` points to the real API: the back end has no `/api/v1` prefix.

## Capabilities

### New Capabilities

- `auth`: sign-in, session restore on startup, the sales-manager-only access rule, and sign-out in the manager app.
- `weekly-summary`: the weekly sales numbers the sales manager sees in the app, with refresh, loading, error, offline, and access-denied states.

### Modified Capabilities

None. No capability exists yet under `openspec/specs/`.

## Impact

- Native build: **not needed.** The change ships as JavaScript only. `@tanstack/react-query` is a JavaScript library, no config plugin, permission, or `app.json` change is involved, and `expo-secure-store` is deliberately not added (see the ADR). It runs in Expo Go.
- Navigation and deep links: the app gets a public sign-in route and a group of routes that require a sales manager session. The `/` route stops showing the example and becomes the weekly summary. `scheme`, bundle identifier, and package stay the same.
- API contract: consumes `POST /auth/login`, `GET /auth/me`, `POST /auth/logout` (BACK-01, in `develop`) and `GET /painel/semana` (BACK-09 contract). The app does not change the API.
- Environment: `EXPO_PUBLIC_API_URL` now has to point to the portal back end (port 3001 locally, no path). No new variable. For Expo web, the web origin must be listed in the back end's local `CORS_ORIGINS`.
- Security: the session token never reaches JavaScript: the cookie is HttpOnly and the operating system's cookie store keeps it. Nothing secret goes into `EXPO_PUBLIC_*`. A role other than `GERENTE` is signed out on the server, not only hidden. The back end still enforces the role on every dashboard route (403).
- Privacy: the app shows client and salesperson names and amounts only to the signed-in sales manager, and writes none of them to logs or to device storage.
- Accessibility: every button and field has a role and a label; the variation arrow has a spoken label; errors are written in text, never by color alone.
- Dependencies: `@tanstack/react-query` added with an exact version (D8).
- Documentation: ADR `docs/adr/0001-session-cookie-in-the-app.md`, `.env.example`, `SETUP.md` (pointing the app to the local back end and the CORS origin for Expo web), and `docs/changes/add-manager-sign-in-and-weekly-summary.md`.

## In scope

- The `auth` and `weekly-summary` features, their routes, the provider for React Query, and the formatters in `src/shared/utils/`.
- `credentials: "include"` in the HTTP client, so Expo web sends the cookie.
- Removing the `example` feature.
- Automated tests for every scenario, with the network faked through `@test/mocks/http`.

## Out of scope

- The Risk and Notices tabs (MOB-02, MOB-03) and the taps on the cards that would open them.
- Keeping the last numbers on the device to show them offline (MOB-02). Offline shows only the message.
- Choosing another week (the app always shows the current one) and the list of overdue clients.
- The finance role in the app: the API allows it, but the app is for the sales manager only (US-016).
- Any change to the back end.
