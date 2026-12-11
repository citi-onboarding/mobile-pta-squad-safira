---
change_id: add-manager-sign-in-and-weekly-summary
date: 2026-12-01
status: shipped # in-progress | shipped | deprecated
owners: [Beatriz]
tags: [mobile, auth, dashboard]
related_adrs: [ADR-0001]
openspec_change: openspec/changes/archive/2026-12-11-add-manager-sign-in-and-weekly-summary/
---

# Manager sign-in and "Esta semana" (MOB-01)

## Objective

Give the sales manager the first real screens of the app: sign in with the portal's email and password, and see the numbers of the current week on the phone, read from the portal back end and never from the ERP (US-016, RN-08, RN-14, RN-17, RN-20).

## Change made

- `auth` feature: sign-in (`POST /auth/login`, then `GET /auth/me`), the session restored on startup, the sales-manager-only rule applied in one place (any other role is signed out on the server), the end of the session on any 401, and sign-out. The session is the back end's HttpOnly cookie kept by the device (ADR 0001); the app stores no token and no password.
- `weekly-summary` feature: `GET /painel/semana` with the revenue card (period, amount, the gauge of the visual proposal shown to the client, and the comparison with the previous week), overdue clients, clients at churn risk, revenue by salesperson in proportional bars, the time of the last ERP sync, and pull to refresh.
- Routing: the root layout wraps the routes in a session gate and protects the `(app)` group for a `GERENTE` session and the `(auth)` group for no session (`Stack.Protected`).
- Shared: `formatMoney`, `formatDateTime`, `formatDay`, `formatTime`, `formatWeekDay` and `firstName` in `src/shared/utils/`; `Card`, `ErrorBanner` and `FieldError` in `src/shared/components/`.
- HTTP client: `credentials: "include"` and `onUnauthorized(listener)`, so features learn about the end of the session without importing each other (R2).
- React Query (`@tanstack/react-query` 5.107.1, the portal's version) for the session and the summary, with no automatic retry.
- The boilerplate's `example` feature and `src/app/index.tsx` were removed.
- Test infrastructure: a fresh `QueryClient` per render, `mockRoutes` to answer `fetch` by route, fixtures in the shape of the BACK-09 contract, and an SVG stand-in for Jest.

## Resulting behavior

- The sales manager signs in with the portal's email and password and sees "Olá, {first name}" and "Esta semana".
- A salesperson, finance user or administrator who signs in is signed out on the server and sees "Acesso só para a gerência.".
- Wrong credentials show "E-mail ou senha incorretos."; too many attempts show "Muitas tentativas. Aguarde um minuto e tente novamente."; other failures show "Não foi possível entrar. Tente novamente.". Empty or malformed fields are reported under the field, with the portal's texts, without calling the server. Errors are announced by the screen reader on Android and iOS.
- The app reopens on "Esta semana" while the session lasts (8 hours without use), opens the sign-in without a session, and returns to the sign-in when the session expires or the manager chooses "Sair" (even offline).
- "Esta semana" shows the amounts as `R$ 1.234,56` and dates in Recife time. Pulling down fetches the numbers again and keeps them on screen while it runs; a failed refresh keeps them and says so.
- Loading shows "Buscando no servidor do portal…"; a server error offers "Tentar de novo"; no connection shows "Erro ao conectar. Confira a conexão e tente novamente."; a 403 shows "Acesso só para a gerência.".

## Impact

- JavaScript only: no new native build. `@tanstack/react-query` is pure JavaScript and `react-native-svg` was already a dependency.
- API: consumes `/auth/login`, `/auth/me`, `/auth/logout` (BACK-01) and `/painel/semana` (BACK-09). No change to the back end.
- Environment: `EXPO_PUBLIC_API_URL` now points to the portal back end (`http://localhost:3001` by default). Expo web needs its origin in the back end's `CORS_ORIGINS`.
- Navigation: `/` is "Esta semana" for a sales manager; `/entrar` is the sign-in.
- Blocks MOB-02 (Risk tab and offline numbers), which reuses the session, the header and pull to refresh.

## Validations executed

- `pnpm test` (Jest): 16 suites, 122 tests passed, no warnings and no open handles; coverage 96.88 % statements, 93.1 % branches, 92.94 % functions, 97.86 % lines.
- `pnpm test:tooling`: 29 tests passed (on a path without spaces; `font-classes` fails on a checkout under a folder with spaces, as `AGENTS.md` warns).
- `pnpm typecheck`, `pnpm lint` and `pnpm format:check`: no errors or warnings.
- `openspec validate --all --strict`: passed. `pnpm skills:check`: passed.
- `pnpm build` (`expo export` on a Mac): Android and iOS Hermes bundles and the web bundle exported; static routes `/` and `/entrar`.
- `pnpm run doctor` (on a Mac): 20 of 21 checks passed. The one that failed lists six Expo packages one patch version behind the SDK (`expo`, `expo-router`, `expo-asset`, `expo-constants`, `expo-splash-screen`, `@expo/metro-runtime`). They come unchanged from `develop` and were already recorded in FRONT-02 for a separate pull request.
- Visual review with the `distrilux-ui` skill against `DESIGN.md` (develop of the web repository); fixes in design D11.
- Manual check on an iPhone against the local back end (branch of BACK-09), on 01/12: Fernanda from the seed signs in and sees the week with the gauge, overdue clients, risk not yet calculated and the bars by salesperson; "Sair" returns to the sign-in; Patrícia sees "Acesso só para a gerência."; empty fields show the portal's messages. It ran in Safari on the phone (Expo web), because Expo Go for iOS only opens SDK 58 projects and this template is on SDK 57; nobody in the squad can open it in Expo Go on an iPhone until the template moves to SDK 58. The check found two problems, fixed in task 4.4.

## Related artifacts

- Proposal: `openspec/changes/add-manager-sign-in-and-weekly-summary/proposal.md`
- Specs: `specs/auth/spec.md`, `specs/weekly-summary/spec.md`
- Design: `openspec/changes/add-manager-sign-in-and-weekly-summary/design.md`
- Tasks: `openspec/changes/add-manager-sign-in-and-weekly-summary/tasks.md`
- ADR: `docs/adr/0001-session-cookie-in-the-app.md`

## Usage

Set `EXPO_PUBLIC_API_URL` in `.env` (see `SETUP.md`, step 5), start the back end with the seed, run `pnpm start`, and sign in with the sales manager of the seed.

## Implementation notes

- Left for a separate change, approved by the squad manager on 01/12: the `input` border token, Inter 700 and the type scale of `DESIGN.md`, the disabled button style, and recording the visual proposal in `DESIGN.md`. Until then the field border uses Ardósia (`ink.muted`) for 3:1 contrast.
- The startup check, the sign-in and the summary treat a timeout and no network the same way (status 0), because the card asks for one connection message.
- Keeping the last numbers for offline use is MOB-02.
- Expo Go on iOS only runs the latest SDK (58); on an iPhone the app is checked in Safari (Expo web) or in a development build. Android can install the Expo Go of SDK 57.
- Opened from the iPhone's home screen, the web version shows a generic icon: it has no `apple-touch-icon` yet. It goes with the pending tokens change.
