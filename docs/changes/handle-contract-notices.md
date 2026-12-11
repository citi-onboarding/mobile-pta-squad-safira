---
change_id: handle-contract-notices
date: 2026-12-10
status: in-progress
owners: [Luana Allatta Guerra]
tags: [contract-notices, offline, e03]
related_adrs: [ADR-0002]
openspec_change: openspec/changes/handle-contract-notices/
---

# Contract and order notices in the manager app (E03, app)

## Objective

Two of DistriLux's six contracts passed their notice deadline unnoticed. This change shows Fernanda, on her phone, the contracts that need a notice decision and the orders stuck with finance, and lets her mark a contract notice as handled for the portal too (US-022, US-017; formerly MOB-03).

## Change made

- A new feature, `src/features/contract-notices`, built from:
  - a service that reads `GET /avisos` and posts `POST /contratos/{id}/aviso-tratado` with no body;
  - a kept query (`["notices"]`) through `useKeptQuery`;
  - a mutation that reads the notices again after a mark or a 409, choosing the message by `codigo`;
  - the screen on `KeptDataScreen`;
  - `useNoticesTabLabel` for the tab's title and accessible label.
- The route `src/app/(app)/avisos.tsx` and a third tab in the signed-in layout.
- `"notices"` is added to the roots kept on the phone (ADR 0002).
- The shared `Button` takes an optional `accessibilityLabel` and keeps its name while loading, so that a screen reader still reads "Confirmar" while the spinner shows.

## Resulting behavior

- **Tab:** a third tab reads "Avisos ({n})", counting contracts and orders, or "Avisos" when nothing is pending. A screen reader reads it as "Avisos, {n} aviso(s) pendente(s)".
- **Contracts:** each contract shows its client, "Contrato {número} · Avisar até {data}" or "· Prazo de aviso vencido em {data}", "Ao vencer, o cliente fica bloqueado no ERP.", and "Marcar como tratado".
- **Orders:** each order shows "Há mais de 1 dia útil", the client, "Vendedor: {nome}", and the total.
- **Empty:** "Nenhum aviso pendente.".
- **Marking a notice:**
  - "Marcar como tratado" asks "Marcar o aviso do contrato {número} como tratado?" in place.
  - "Confirmar" marks the notice. The contract then leaves the list and the count, on the portal too. "Cancelar" sends nothing.
  - The messages are the portal's: `AVISO_JA_TRATADO` shows "Este aviso já foi tratado.", `CONTRATO_SEM_AVISO` shows "Este contrato não tem mais aviso para tratar.", and any other failure, including no connection, shows "Não foi possível marcar o aviso como tratado. Tente de novo.".
- **Refresh and states:**
  - Pulling down fetches the notices again.
  - The loading, error with retry, and 403 states work as on the other tabs.
  - With no connection, the tab shows the last notices and "Sem conexão. Mostrando os números de {DD/MM/YYYY HH:mm}.". The notices are erased on sign-out and on a 401.

## Impact

- **Navigation:** new tab and route `/avisos`. `/` and `/risco` are unchanged.
- **API:**
  - The app reads `GET /avisos` and calls `POST /contratos/{id}/aviso-tratado`. It needs the backend change `handle-contract-notices` deployed; without it the tab shows "Não foi possível carregar os avisos.".
  - The notices are read when the manager signs in, for the count.
- **Privacy:** contract numbers, client names, order totals, and salesperson names join the numbers kept on the phone under ADR 0002, erased on sign-out and 401.
- **Shared component:** `Button` now always sets its accessible label, by default its visible label.
- **Native build:** not required. JavaScript only: no dependency, permission, or `app.json` change.

## Validations executed

Run on Node 22.23.5 (`engines` >=22.13) in `C:\dev\mobile-pta-squad-safira`:

- `pnpm exec openspec validate handle-contract-notices --strict`: "Change 'handle-contract-notices' is valid".
- **TDD cycle:**
  - Red, against stubs: 26 of 86 tests fail on their assertions.
  - Green: 21 suites, 208 of 208; typecheck and lint pass.
  - Details are in `tasks.md`.
- `pnpm format:check`: all matched files use Prettier code style.
- `pnpm verify`: typecheck and lint pass; 21 suites, 208 of 208; tooling 41 of 41; OpenSpec 6 of 6; skills check passes.
- `pnpm test:coverage`: 208 of 208; 98.2% statements, 95.66% branches, 96.32% functions, 98.61% lines.
  - The screen file's first test renders React Native cold and took about 5 s, the default limit, so it has a 15 s limit. `churn-risk`'s first test takes 4.9 s on the same machine.
- `pnpm build`: exported, including `/(app)/avisos`.
- `pnpm run doctor`: not run. No dependency or `app.json` change.

## Related artifacts

- Proposal: `openspec/changes/handle-contract-notices/proposal.md`
- Specifications: `openspec/changes/handle-contract-notices/specs/contract-notices/spec.md`
- Design: `openspec/changes/handle-contract-notices/design.md`
- Tasks: `openspec/changes/handle-contract-notices/tasks.md`
- ADRs: ADR-0002 (last numbers kept on the phone). Backend: change `handle-contract-notices` and its ADR 0013. Web: change `handle-contract-notices`.

## Usage

Sign in as a GERENTE, open "Avisos (n)", touch "Marcar como tratado", and then "Confirmar".

## Implementation notes

- **ADR evaluation: not needed.** The notices reuse the kept-numbers decision of ADR 0002 by adding one key root, and the feature follows `churn-risk`. The `Button` label is a local, reversible change.
- The notices are read again when the tab opens, after the read for the count at sign-in.
- A mark is never queued offline: the failure asks to try again, so no mark reaches the server later without Fernanda knowing.
