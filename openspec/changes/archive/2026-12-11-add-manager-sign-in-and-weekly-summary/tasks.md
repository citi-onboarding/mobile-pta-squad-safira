## 1. SDD

- [x] 1.1 Write proposal, design, specs (`auth`, `weekly-summary`), and tasks for `add-manager-sign-in-and-weekly-summary`.
- [x] 1.2 Write ADR `docs/adr/0001-session-cookie-in-the-app.md` and add it to the ADR index.
- [ ] 1.3 Validate with `pnpm spec:validate` and get the developer's confirmation.

## 2. Red

- [x] 2.1 Add `@tanstack/react-query@5.107.1` with an exact version and give `test/render.tsx` a fresh `QueryClient` per render (test infrastructure only, no production behavior).
- [x] 2.2 Developer writes the failing tests for every scenario, faking the network with `@test/mocks/http`:
  - formatters: money in reais with cents, moment, day, time, and week day in America/Recife (`src/shared/utils/__tests__/`);
  - HTTP client: requests include the cookies (`src/services/http/__tests__/client.test.ts`);
  - auth service: login, me, and logout URLs and bodies; 401, 429, 500, and network errors (`src/features/auth/__tests__/auth-service.test.ts`);
  - session: restored on startup, 401 without a session, another role signed out, offline with retry, expired session (`src/features/auth/__tests__/use-session.test.tsx`);
  - sign-in: manager gets in, in progress, empty fields, wrong credentials, 429, server error, salesperson and finance refused, accessible labels (`src/features/auth/__tests__/sign-in-screen.test.tsx`);
  - weekly summary service: URL with no date (`src/features/weekly-summary/__tests__/weekly-summary-service.test.ts`);
  - weekly summary: greeting, revenue and the four variation cases, overdue, risk calculated and not calculated, salespeople with and without a name and empty, sync time, fetch time, pull to refresh with success and failure, loading, error and retry, offline, access denied, 401 to sign-in, sign-out, accessible labels (`src/features/weekly-summary/__tests__/weekly-summary-screen.test.tsx`).
- [x] 2.3 Run the tests and confirm each one fails for the expected reason.

## 3. Green

- [x] 3.1 Formatters in `src/shared/utils/` exported through the barrel (D6).
- [x] 3.2 `credentials: "include"` in `src/services/http/client.ts` and `http://localhost:3001` as the base URL fallback (D1, D8).
- [x] 3.3 `QueryClientProvider` in `src/providers/app-providers.tsx` with the app defaults (D2).
- [x] 3.4 `auth` feature: service, session hook, sales-manager rule, sign-in screen, offline startup state, and `index.ts` (D3, D4, D5).
- [x] 3.5 `weekly-summary` feature: service, hook, screen with the four cards, bars, footer, pull to refresh, and every state, and `index.ts` (D5, D7).
- [x] 3.6 Routes: `_layout.tsx` with protected groups, `(auth)/entrar.tsx`, `(app)/_layout.tsx`, `(app)/index.tsx`; remove `src/app/index.tsx` and `src/features/example/` (D3, D9).
- [x] 3.7 Run the tests and confirm they pass.

## 4. Refactor

- [x] 4.1 Review names, comments, and duplication without changing behavior; tests stay green.

- [x] 4.2 Apply the `distrilux-ui` review: official logo, field and banner errors as alerts with icon, the portal's sign-in texts and email check, shared `Card`, 4 px bars, tabular digits (D11).
- [x] 4.3 Add the revenue gauge of the visual proposal to the revenue card (D12).
- [x] 4.4 Fixes from the manual check on the iPhone: clear the refusal when the person tries again, and keep the accessibility props off the web `<svg>` (unknown DOM attributes in Expo web).

## 5. Consolidation

- [x] 5.1 Update `.env.example` (no `/api/v1`, port 3001, LAN IP explanation kept) and `SETUP.md` (back end address, `CORS_ORIGINS` for Expo web).
- [x] 5.2 Run `pnpm format:check`, `pnpm verify`, `pnpm test:coverage`, `pnpm run doctor`, and `pnpm build`.
- [x] 5.3 Developer checks on a phone against the local back end: Fernanda from the seed signs in and sees the week; Patrícia sees "Acesso só para a gerência."; the session survives closing and reopening the app; amounts and times show in the Recife format.
- [x] 5.4 Write `docs/changes/add-manager-sign-in-and-weekly-summary.md`.

## 6. PM review (#8)

- [x] 6.1 Red: tests for a salesperson with negative revenue (empty bar), a variation that rounds to zero (no arrow, "sem variação"), and a sign-in whose session `/auth/me` does not find (sign-in error).
- [x] 6.2 Green: floor the bar share at 0, take the arrow from the rounded variation, and fail the sign-in when no session follows it.
- [x] 6.3 Run `pnpm format:check`, `pnpm verify`, `pnpm test:coverage`, and `pnpm build` again.
