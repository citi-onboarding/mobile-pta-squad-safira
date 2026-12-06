## Why

At the follow-up meeting of 2026-12-02 (question 16), Fernanda, the sales manager, answered that "sales" means the value of the orders placed, not the revenue billed. On 2026-12-06 the project manager decided to follow her: the portal server's weekly summary now reports sales (`vendasCentavos`, backend change `report-weekly-sales`, ADR-0008 of the backend), and the app's "Esta semana" screen must read and name them as sales.

## What Changes

- **BREAKING (server contract)** The app reads `vendasCentavos`, `semanaAnterior.vendasCentavos`, `porVendedor[].vendasCentavos`, and `porUf[].vendasCentavos` instead of `faturamentoCentavos`. It ships together with the backend change.
- The week's block reads "Vendas da semana · {inicio} a {fim}", and the empty previous week "Sem vendas na semana anterior para comparar.".
- The gauge's spoken label becomes "Vendas da semana comparadas à semana anterior".
- The empty salesperson list reads "Nenhuma venda nesta semana.".

## Capabilities

### New Capabilities

_None._

### Modified Capabilities

- `weekly-summary`: "Revenue of the week", "Revenue gauge", and "Revenue by salesperson" become "Sales of the week", "Sales gauge", and "Sales by salesperson". The capability comes from the active change `add-manager-sign-in-and-weekly-summary`, which must be archived before this one.

## Impact

- Navigation and deep links: none.
- API contract: reads the renamed fields of `GET /painel/semana`; an app built before this change cannot read the new server, and this app cannot read the old one, so both ship together.
- Environment, security, and privacy: none.
- Accessibility: new spoken label for the gauge; the numbers stay written beside it.
- Native build: none. JavaScript only.
- Documentation: change summary at consolidation.

## In scope

- Types, the screen texts, the gauge label, and the tests.

## Out of scope

- Showing revenue next to sales (the project manager chose sales only).
- The new tab "Risco" and the offline numbers (MOB-02).
