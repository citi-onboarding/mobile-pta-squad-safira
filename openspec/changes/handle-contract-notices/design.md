## Context

See proposal.md - Why. The app has the tabs "Início" and "Risco" (MOB-02). Their numbers come from `useKeptQuery` and `KeptDataScreen` in `src/shared`, and `kept-numbers.ts` keeps on the phone the queries whose key root is listed in `KEPT_QUERY_ROOTS` (ADR 0002). Features talk to the server only through `httpClient` (R5) and do not import each other (R2).

## Goals / Non-Goals

**Goals:**

- One feature `src/features/contract-notices` with the service, the hook, the mutation, the screen, and the tab label, exported through its `index.ts` (R3).
- The same refusal rules and texts as the portal.

**Non-Goals:**

- No runtime schema validation: the other features type the answer without parsing it, and this one follows them.
- No connectivity detection before a mark (NetInfo): a failed request is the signal, as in MOB-02.

## Decisions

### 1. The tab label reads the notices query

The tabs are declared in `src/app/(app)/_layout.tsx`, which may only lay out routes (R1). The feature exports `useNoticesTabLabel()`, which reads the notices query (`["notices"]`) and returns the title and the accessibility label. The layout passes them to `Tabs.Screen`. Because the label needs the count, the notices are read when the signed-in group opens, not when the tab is first opened.

- **Rejected:** counting only after the tab is opened. The tab would read "Avisos" until then, which defeats the reason for the count.
- **Rejected:** a second, lighter endpoint for the count. The list is small, and one query keeps the count and the list in step.

### 2. Kept like the other numbers

`"notices"` joins `KEPT_QUERY_ROOTS`. A new key root changes no kept shape, so `KEPT_NUMBERS_VERSION` stays "1". Erasing on sign-out and 401 comes from the existing mechanism.

### 3. Mark with an in-place confirmation, then read again

The confirmation is shown inside the contract's card, as on the portal, instead of a native `Alert`, so that it can be read by a screen reader in place, tested without a native mock, and behaves the same on web. After a success or a 409 the hook invalidates `["notices"]`. The refusal is chosen by `HttpError.body.codigo`. A network failure gets the generic message: the notice was not marked, and the kept list stays.

### 4. Texts match the portal

The contract lines, the blocking text, the question, and the refusal messages are copied from the portal's `sales-dashboard` spec, so Fernanda reads the same words in both places. The order chip is shortened to "Há mais de 1 dia útil" (task E03) because the tab is narrow.

## Risks / Trade-offs

- [The notices are fetched at every sign-in even if the tab is never opened] → One small request; the same data is kept for offline use.
- [A mark made offline fails] → The generic message asks to try again; nothing is queued, so no mark is sent later without her knowing.
- [The backend is not deployed yet] → `GET /avisos` answers 404 and the tab shows its error state. Ship after the backend and the web E03.

## Migration Plan

JavaScript only. Ship after the backend `handle-contract-notices`. Rollback: revert this change; the kept copy of the notices is ignored by the previous version, because its key root is no longer kept.
