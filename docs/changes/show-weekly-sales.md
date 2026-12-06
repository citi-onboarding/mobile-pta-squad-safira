---
change_id: show-weekly-sales
date: 2026-12-06
status: in-progress
owners: [Safira Moraes]
tags: [mobile, weekly-summary, sales]
related_adrs: [] # The decision is ADR-0008 in the backend repository.
openspec_change: openspec/changes/show-weekly-sales/
---

# Sales of the week in the manager app

## Objective

Show on "Esta semana" the value of the orders placed (sales), which is what the sales manager asked for (question 16, 2026-12-02), now that the portal server reports sales instead of revenue.

## Change made

- The app reads `vendasCentavos` in the summary, the previous week, and the salesperson and state lists of `GET /painel/semana` (backend change `report-weekly-sales`).
- Texts: "Vendas da semana · {inicio} a {fim}", "Sem vendas na semana anterior para comparar.", and "Nenhuma venda nesta semana."; the gauge's spoken label is "Vendas da semana comparadas à semana anterior".
- The gauge component and its helper are renamed `SalesGauge` and `sales-gauge`, with no change in drawing.
- The custom web document renders the scripts, styles, and document attributes supplied by Expo Router 58. This restores client startup on the exported web app.
- A negative sales total in the previous week has a distinct comparison message. A zero total keeps the existing message.

## Resulting behavior

- The week's block, the gauge, and "Por vendedor" show sales, with the same amounts, comparison, arrows, and bars as before.
- Overdue clients, clients at risk, freshness, refresh, and the error states are unchanged.

## Impact

- Breaking against the server: this app needs the backend of `report-weekly-sales`, and the old backend cannot feed it. The backend pull request (branch `feat/weeklySales` of the backend repository) and this one merge together and deploy together.
- JavaScript only: no new native build.

## Validations executed

Run on 2026-12-06:

- `openspec validate show-weekly-sales --strict`: valid.
- `pnpm format:check`: passed.
- `pnpm verify`: typecheck, lint, 137 Jest tests, 33 tooling tests, all 4 OpenSpec changes, and the agent skills check passed.
- `pnpm test:coverage`: 137 tests passed with 97.96% line coverage overall and 100% line coverage in the weekly summary feature.
- `pnpm exec expo export --output-dir <temporary-directory>`: Android, iOS, and web bundles exported successfully.
- Chrome smoke test with simulated session and weekly summary responses: the heading, total, salesperson section, and accessible gauge label rendered at 390 × 844 and 1280 × 900 without horizontal overflow.
- The web document regression test renders the HTML and checks for the stylesheet in the head and the client script after the page content. It failed against the document from `develop`.
- The project owner confirmed the manual test on a phone using Expo Go. The device platform was not specified.

## Related artifacts

- Proposal: `openspec/changes/show-weekly-sales/proposal.md`
- Specification: `openspec/changes/show-weekly-sales/specs/weekly-summary/spec.md` and `openspec/changes/show-weekly-sales/specs/design-system/spec.md`
- Tasks: `openspec/changes/show-weekly-sales/tasks.md`
- Design: Not applicable (renaming, texts, and the web document fix).
- ADR: Backend ADR-0008 (`docs/adr/0008-dashboard-sales-are-orders-placed.md`) defines sales as orders placed. A mobile ADR is unnecessary because the app adopts that contract through local changes to the weekly summary.

## Usage

Sign in as the sales manager and open "Esta semana".

## Implementation notes

- Archive `add-manager-sign-in-and-weekly-summary` before this change: this one renames and modifies three of its requirements.
- OpenSpec uses scenario headings to track existing scenarios during archive. The delta keeps those headings and updates their content to describe sales. Applying both changes in order and validating the resulting specification succeeded in a temporary copy.
