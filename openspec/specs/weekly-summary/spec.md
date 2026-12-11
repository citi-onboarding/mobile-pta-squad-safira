# weekly-summary Specification

## Purpose

Shows the sales manager the numbers of the current week on the phone, read from the portal server, so she can follow the sales team away from the office (US-016, RN-14, RN-17, RN-20).

## Requirements

### Requirement: Weekly numbers from the portal server

The app SHALL read the summary of the current week from the portal server's weekly summary, without a date, so the server picks the week that contains today in America/Recife. The app MUST NOT call the ERP and MUST NOT compute revenue itself. The summary SHALL greet the sales manager with "Olá, {first name}" and SHALL be titled "Esta semana".

#### Scenario: Summary opens

- **WHEN** the sales manager Fernanda Cavalcanti opens the weekly summary
- **THEN** the app asks the portal server for the weekly summary with no date and shows "Olá, Fernanda" and "Esta semana"

### Requirement: Amounts and dates in the portal format

Every amount SHALL come from the server in cents and SHALL be shown in reais with cents, as `R$ 1.234,56`, the same format as the portal. Dates SHALL be shown in the America/Recife time zone: a day as `DD/MM/YYYY`, a day of the week range as `DD/MM`, and a moment as `DD/MM/YYYY HH:mm`.

#### Scenario: Amount in reais

- **WHEN** the server sends a revenue of `41234556` cents
- **THEN** the app shows `R$ 412.345,56`

#### Scenario: Moment in Recife time

- **WHEN** the server sends the moment `2026-12-01T13:05:00.000Z`
- **THEN** the app shows `01/12/2026 10:05`

### Requirement: Revenue of the week

The summary SHALL show "Faturamento da semana · {inicio} a {fim}" with the week's first and last days as `DD/MM`, the revenue of the week, and the comparison with the previous week as "▲ x,x% vs semana anterior (R$ …)" when revenue grew, "▼ x,x% vs semana anterior (R$ …)" when it fell, and "0,0% vs semana anterior (R$ …)" when it did not change, where the amount is the previous week's revenue and the percentage is the server's variation with one decimal place and a decimal comma. When the server sends no variation, because the previous week had no revenue, the summary SHALL show "Sem faturamento na semana anterior para comparar.". The arrow SHALL have a spoken label ("alta" or "queda") so it is not conveyed by symbol or color alone.

#### Scenario: Revenue grew

- **WHEN** the week from 2026-11-30 to 2026-12-06 has `112500` cents, the previous week `100000` cents, and a variation of `12.5`
- **THEN** the summary shows "Faturamento da semana · 30/11 a 06/12", `R$ 1.125,00`, and "▲ 12,5% vs semana anterior (R$ 1.000,00)"

#### Scenario: Revenue fell

- **WHEN** the variation is `-33.3` and the previous week had `300` cents
- **THEN** the summary shows "▼ 33,3% vs semana anterior (R$ 3,00)"

#### Scenario: Revenue did not change

- **WHEN** the variation is `0`
- **THEN** the summary shows "0,0% vs semana anterior" with the previous week's amount and no arrow

#### Scenario: No revenue in the previous week

- **WHEN** the variation is `null`
- **THEN** the summary shows "Sem faturamento na semana anterior para comparar."

### Requirement: Revenue gauge

The revenue of the week SHALL also be drawn as the semicircular gauge of the visual proposal shown to the client: an arc from zero to a scale 25% above the larger of the two weeks' revenue, rounded up to the next R$ 100.000 (never less than R$ 100.000), a needle at this week's revenue, and a mark at the previous week's. The screen reader SHALL read the gauge as "Faturamento da semana comparado à semana anterior", and the numbers SHALL stay written beside it, so the gauge never carries information alone.

#### Scenario: Gauge of a week that grew

- **WHEN** the week has `41234500` cents and the previous week `38000000` cents
- **THEN** the gauge goes from zero to R$ 600.000, the needle sits at 68,7% of the arc, and the mark at 63,3%

#### Scenario: Weeks without revenue

- **WHEN** both weeks have no revenue
- **THEN** the gauge goes from zero to R$ 100.000 with the needle and the mark at zero

#### Scenario: Gauge read by a screen reader

- **WHEN** a screen reader reaches the gauge
- **THEN** it reads "Faturamento da semana comparado à semana anterior"

### Requirement: Overdue clients

The summary SHALL show "Clientes em atraso" with the number of clients with overdue receivables and "R$ … vencidos" with their overdue amount, as the server sends them.

#### Scenario: Clients overdue

- **WHEN** the server sends 7 overdue clients and `1250050` cents overdue
- **THEN** the summary shows "Clientes em atraso", `7`, and "R$ 12.500,50 vencidos"

#### Scenario: No client overdue

- **WHEN** the server sends 0 overdue clients and `0` cents
- **THEN** the summary shows `0` and "R$ 0,00 vencidos"

### Requirement: Clients at churn risk

The summary SHALL show "Clientes em risco" with "{alto} alto · {médio} médio" and "Calculado em {DD/MM/YYYY}" from the latest calculation (RN-20). While the server sends no calculation time, because the risk was never calculated, the summary SHALL show "Risco ainda não calculado" instead of the counts.

#### Scenario: Risk calculated

- **WHEN** the server sends 3 high, 4 medium, and a calculation on `2026-11-30T12:00:00.000Z`
- **THEN** the summary shows "3 alto · 4 médio" and "Calculado em 30/11/2026"

#### Scenario: Risk never calculated

- **WHEN** the server sends no calculation time
- **THEN** the summary shows "Risco ainda não calculado" and does not show "0 alto · 0 médio"

### Requirement: Revenue by salesperson

The summary SHALL show "Por vendedor" with one bar per salesperson the server lists, in the server's order (largest revenue first), each with the salesperson's first name and the amount, and each bar's length proportional to the largest amount. A salesperson the server sends without a name SHALL appear as "Sem vendedor ativo". When the server lists no salesperson, the summary SHALL show "Nenhum faturamento nesta semana.".

#### Scenario: Salespeople with revenue

- **WHEN** the server lists Patrícia Lima with `500000` cents and Rodrigo Alves with `250000` cents
- **THEN** the summary shows "Patrícia" with `R$ 5.000,00` first and "Rodrigo" with `R$ 2.500,00` after, with Rodrigo's bar half as long

#### Scenario: Salesperson without an active user

- **WHEN** the server lists a salesperson code with no name
- **THEN** that entry shows "Sem vendedor ativo"

#### Scenario: No revenue in the week

- **WHEN** the server lists no salesperson
- **THEN** the summary shows "Nenhum faturamento nesta semana."

### Requirement: Freshness of the data

The summary SHALL end with "Dados do ERP de {DD/MM/YYYY HH:mm}" from the last complete receivables sync the server reports, and SHALL show "Dados do ERP ainda não sincronizados." when the server reports none. It SHALL also show "↓ Puxe para atualizar · atualizado às {HH:mm}" with the time the numbers were last fetched from the portal server.

#### Scenario: Last sync known

- **WHEN** the server reports the last receivables sync at `2026-12-01T11:02:00.000Z`
- **THEN** the summary shows "Dados do ERP de 01/12/2026 08:02"

#### Scenario: Never synced

- **WHEN** the server reports no receivables sync
- **THEN** the summary shows "Dados do ERP ainda não sincronizados."

#### Scenario: Time of the fetch

- **WHEN** the numbers arrive from the server at 09:41 in Recife
- **THEN** the summary shows "↓ Puxe para atualizar · atualizado às 09:41"

### Requirement: Pull to refresh

Pulling the summary down SHALL fetch the weekly summary from the portal server again, never from the ERP. While it refreshes, the numbers already on screen SHALL stay visible; when it finishes, the numbers and the fetch time SHALL be the new ones. If the refresh fails, the app SHALL show "Não foi possível atualizar os números." as an alert the screen reader announces, and keep the numbers already on screen.

#### Scenario: Refresh brings new numbers

- **WHEN** the sales manager pulls the summary down and the server now sends a higher revenue
- **THEN** the app asks the server again and shows the new revenue and the new fetch time

#### Scenario: Refresh fails

- **WHEN** the sales manager pulls the summary down and the request fails
- **THEN** the app keeps the numbers on screen and shows "Não foi possível atualizar os números."

### Requirement: Loading, error, offline, and access-denied states

Until the first answer arrives, the summary SHALL show "Buscando no servidor do portal…". When the server fails, it SHALL show "Não foi possível carregar os números da semana." with "Tentar de novo", which asks the server again. When the request never reaches the server, it SHALL show only the message "Erro ao conectar. Confira a conexão e tente novamente." with "Tentar de novo", and no numbers. When the server answers 403, it SHALL show "Acesso só para a gerência." and no numbers.

#### Scenario: Loading

- **WHEN** the summary was asked for and the server has not answered yet
- **THEN** the app shows "Buscando no servidor do portal…"

#### Scenario: Server error and retry

- **WHEN** the server answers the summary with 500 and the sales manager then chooses "Tentar de novo" and the server answers 200
- **THEN** the app first shows "Não foi possível carregar os números da semana." and then the weekly numbers

#### Scenario: Offline

- **WHEN** the request for the summary never reaches the server
- **THEN** the app shows "Erro ao conectar. Confira a conexão e tente novamente." and "Tentar de novo", and no number

#### Scenario: Access denied

- **WHEN** the server answers the summary with 403
- **THEN** the app shows "Acesso só para a gerência." and no number

### Requirement: Accessible summary

Every button SHALL have an accessible role and label, every number SHALL be read together with its label, and the state messages SHALL be written as text.

#### Scenario: Screen reader reads the summary

- **WHEN** a screen reader goes through the summary
- **THEN** it reads each card title with its number, the variation with "alta" or "queda", the "Sair" button by its label, and the "Tentar de novo" button by its label when it is shown
