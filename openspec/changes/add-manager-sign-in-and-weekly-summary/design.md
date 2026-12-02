## Context

See `proposal.md` (Why). The app is the boilerplate after FRONT-02: DistriLux tokens and Inter are in place, `src/app/index.tsx` still renders the disposable `example` feature, there is no session and no data library. The HTTP client in `src/services/http/client.ts` is the only caller of `fetch` (R5) and turns every failure into `HttpError`, where status `0` means the request never reached the server.

The back end (BACK-01) authenticates with the HttpOnly cookie `distrilux_session`, renewed on every call and valid for 8 hours without use, and has no bearer token. The login answers `{ id, nome, papel }`; `GET /auth/me` answers the same or 401. The dashboard (BACK-09) answers `GET /painel/semana` to `GERENTE` and `FINANCEIRO`, 403 to the other roles, with amounts in cents. Locally the back end listens on port 3001 with no path prefix, and `CORS_ORIGINS` lists the origins allowed to send credentials.

## Goals / Non-Goals

**Goals:**

- Keep the session entirely in the operating system's cookie store, with no native module and no new build.
- Decide which screen to show from a single source of truth for the session.
- Make every state in the specs reachable in a Jest test by faking only `fetch`.

**Non-Goals:**

- Caching the summary on the device for offline use (MOB-02).
- A tab bar: with a single tab it would be empty navigation. MOB-02 adds it with the Risk tab.
- Detecting connectivity before a request (NetInfo): the request's own failure is enough for the states the card asks for.

## Decisions

### D1. Session by the HttpOnly cookie kept by the device

The app relies on the cookie store of React Native's `fetch` (NSHTTPCookieStorage on iOS, the cookie jar backed by Android's `CookieManager`), which keeps `distrilux_session` and sends it back on every request to the same host. The cookie has a `Max-Age`, so it is persistent and survives closing the app. On web, the browser keeps it, and the client sends `credentials: "include"`. Recorded in ADR 0001 because it is a security boundary that every later app screen depends on.

- Rejected: a bearer token stored with `expo-secure-store`. It needs a native module and a new build, and a change in the back end to issue the token, and it puts the token within reach of JavaScript.
- Rejected: storing the password to sign in again. Never acceptable.

### D2. React Query for the session and the summary

`@tanstack/react-query` `5.107.1`, the version the portal uses, pinned exactly (D8). It is JavaScript only. The session is the query `["auth", "session"]` over `GET /auth/me`; sign-in and sign-out are mutations that write the session into that query or clear it. The summary is the query `["weekly-summary"]`. Pull to refresh calls `refetch`, which keeps the previous data while it runs, and `dataUpdatedAt` gives the "atualizado às" time.

- Defaults for the app: no automatic retry. "Tentar de novo" and pull to refresh are the retries the person controls, an error status (401, 403, 429) will not change on retry, and an automatic retry would delay the offline message by several seconds. Tests build a fresh `QueryClient` per render, through `test/render.tsx`, so no state leaks between tests.
- Rejected: hand-written loading and error state in each hook, as in the `example` feature. It would duplicate what the portal already gets from React Query, and refresh with the previous data kept is easy to get wrong.

### D3. Routing with protected groups

`src/app/_layout.tsx` mounts the providers and a `Stack` with `Stack.Protected`: the `(app)` group is available only when the session is a sales manager session, and the `(auth)` group (`entrar`) only when there is none. The guard value comes from the `auth` feature through its `index.ts` (R3), so the layout keeps no logic of its own (R1). While the session query is loading on startup, the layout renders nothing and the splash stays (the providers already hold it until the fonts load). A network failure on startup shows the offline message from the `auth` feature with "Tentar de novo".

- Rejected: a `useEffect` with `router.replace` in each screen. It flashes the wrong screen, and the rule would be repeated per screen.

### D4. Sales-manager-only rule inside the `auth` feature

After `POST /auth/login`, the feature calls `GET /auth/me` (as the card asks) and checks `papel`. Any role other than `GERENTE` triggers `POST /auth/logout`, clears the session query, and leaves the message "Acesso só para a gerência." for the sign-in screen. The same check runs when the session is restored on startup. The rule lives in one function of the feature, so the route guard and the sign-in use the same decision. The back end still answers 403 to a salesperson on the dashboard, so the app is not the only barrier.

### D5. Errors mapped once per feature

- Sign-in: 401 → "E-mail ou senha incorretos."; 429 → "Muitas tentativas. Aguarde um minuto e tente novamente."; anything else → "Não foi possível entrar. Tente novamente." (the portal's texts).
- Summary: status 0 → offline; 401 → the session query is cleared and the guard opens the sign-in; 403 → access denied; anything else → error with retry.
- Status 0 also covers the 15-second timeout. Both mean "the server could not be reached", and the card asks for one offline message, so they are not told apart.

### D6. Formatters in `src/shared/utils/`

`formatMoney(cents)` and `formatDateTime(timestamp)` copy the portal's implementation (`Intl.NumberFormat` and `Intl.DateTimeFormat` with `pt-BR` and `America/Recife`). The app also needs `formatDay` (`DD/MM/YYYY` of a moment, for "Calculado em"), `formatTime` (`HH:mm`, for "atualizado às"), and `formatWeekDay` (`DD/MM` of a `YYYY-MM-DD` calendar date, read from the string so no time zone can move it). Exported through the `src/shared/utils/index.ts` barrel.

- Risk: Hermes needs full `Intl` with time zones. Expo SDK 57 ships Hermes with `Intl` on both platforms; the formatters are checked by hand on a device in the consolidation phase.

### D7. Revenue by salesperson as plain bars

Each bar is a `View` whose width is the salesperson's revenue divided by the largest one, filled with the brand's chart color from the tokens (R6). No chart library. The first name is the first word of `vendedorNome`.

### D8. Base URL and environment

`EXPO_PUBLIC_API_URL` keeps its role and becomes required in practice; `.env.example` shows `http://localhost:3001` and keeps the explanation of the emulator address and the computer's LAN IP for a phone. The JSONPlaceholder fallback in `src/config/env.ts` becomes `http://localhost:3001`, so the app never calls a third-party demo API.

### D9. Removing the `example` feature

Its route, feature folder, and tests go, as `AGENTS.md` foresees. Nothing else imports it.

### D10. Session expiry reported by the HTTP client

A 401 to any request means the session is over (spec "Session expired while in use"). The `weekly-summary` feature cannot import `auth` (R2), so `src/services/http` tells subscribers about every 401 through `onUnauthorized(listener)`, and the `auth` feature subscribes and clears the session, which makes the route guard open the sign-in. A 401 to the sign-in itself also notifies, which is harmless: there is no session to clear.

- Rejected: each feature clearing the session itself. It would need `weekly-summary` to know about `auth`.

### D11. Review against DESIGN.md (distrilux-ui skill)

The `distrilux-ui` review of the screens led to these changes inside this task:

- The sign-in shows the official stacked logo (`logo-empilhada.svg` from the portal's brand assets), not the app icon. Jest maps `.svg` imports to `test/mocks/svg.tsx`, because it does not run Metro's SVG transformer.
- Field problems appear under the field with the warning sign and a red border, and server errors in a banner with icon and red outline. Both use `accessibilityRole="alert"`, so iOS announces them too (`accessibilityLiveRegion` alone is Android only). They are shared components (`ErrorBanner`, `FieldError`, `Card`) with their own tests.
- The sign-in texts and the email shape check are the portal's ("Preencha o e-mail.", "Digite um e-mail válido, como nome@distrilux.com.br.", "Preencha a senha.").
- Bars use the 4 px corner (no pills), numbers use tabular digits, and the loading states are announced as progress.
- Field borders use Ardósia (`ink.muted`) to reach 3:1 against white until the `input` token reaches the app.

Left for a separate change, "update the DistriLux tokens", that needs the squad manager's approval: the `input` border token, Inter 700 with the type scale of DESIGN.md (title-1, title-2, body at 15 px), and the disabled button in Névoa and Ardósia.

### D12. Revenue gauge of the visual proposal

The squad manager approved (01/12) bringing the gauge of the visual proposal shown to the client into the revenue card. It is drawn with `react-native-svg`, already a dependency, with the proposal's geometry: an arc from zero to a scale 25% above the larger week, rounded up to R$ 100.000, a needle for this week, and a mark for the previous week. Colors come from the tokens (R6): the arc in `brand` over `brand.light`, the needle and the mark in `ink`. The scale is a pure function with its own tests; the drawing has one accessible label, and the numbers stay written beside it.

- Rejected: a chart library. One arc does not justify a dependency.

## Risks / Trade-offs

- [Android may not persist the cookie jar when the app is killed right after signing in] → manual check in consolidation: sign in, close the app from recents, reopen. If it fails, the person signs in again; the back end is unchanged and a follow-up can revisit D1.
- [Expo web needs the web origin in the back end's `CORS_ORIGINS` and the same site for the `SameSite=Lax` cookie] → documented in `SETUP.md`; web is a development aid, the target is the phone.
- [The contract of `GET /painel/semana` is published, but its implementation may arrive later] → tests use responses in the contract's format; the real API is checked by hand when BACK-09 is in `develop`.
- [A phone on the LAN talks to the back end over plain HTTP in development] → allowed for local development only; production uses HTTPS (`secure` cookie).

## Migration Plan

JavaScript only: no native build. Rollback is reverting the merge. The checkout of each developer needs `pnpm install` for the new dependency and a `.env` pointing to the back end.
