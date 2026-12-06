## RENAMED Requirements

- FROM: `### Requirement: Revenue of the week`
- TO: `### Requirement: Sales of the week`

- FROM: `### Requirement: Revenue gauge`
- TO: `### Requirement: Sales gauge`

- FROM: `### Requirement: Revenue by salesperson`
- TO: `### Requirement: Sales by salesperson`

## MODIFIED Requirements

### Requirement: Sales of the week

The summary SHALL show "Vendas da semana · {inicio} a {fim}" with the week's first and last days as `DD/MM`, the sales of the week (the value of the orders placed, as the server sends them in `vendasCentavos`), and the comparison with the previous week as "▲ x,x% vs semana anterior (R$ …)" when sales grew, "▼ x,x% vs semana anterior (R$ …)" when they fell, and "0,0% vs semana anterior (R$ …)" when they did not change, where the amount is the previous week's sales and the percentage is the server's variation with one decimal place and a decimal comma. When the server sends no variation and the previous week total is zero, the summary SHALL show "Sem vendas na semana anterior para comparar.". When the previous week total is negative and the server sends no variation, the summary SHALL show "Comparação indisponível: saldo de vendas negativo na semana anterior.". The arrow SHALL have a spoken label ("alta" or "queda") so it is not conveyed by symbol or color alone.

#### Scenario: Revenue grew

- **WHEN** the week from 2026-11-30 to 2026-12-06 has `112500` cents of sales, the previous week `100000` cents, and a variation of `12.5`
- **THEN** the summary shows "Vendas da semana · 30/11 a 06/12", `R$ 1.125,00`, and "▲ 12,5% vs semana anterior (R$ 1.000,00)"

#### Scenario: Revenue fell

- **WHEN** the variation is `-33.3` and the previous week had `300` cents
- **THEN** the summary shows "▼ 33,3% vs semana anterior (R$ 3,00)"

#### Scenario: Revenue did not change

- **WHEN** the variation is `0`
- **THEN** the summary shows "0,0% vs semana anterior" with the previous week's amount and no arrow

#### Scenario: No revenue in the previous week

- **WHEN** the previous week total is zero and the variation is `null`
- **THEN** the summary shows "Sem vendas na semana anterior para comparar."

#### Scenario: Negative sales total in the previous week

- **WHEN** the previous week has `-10000` cents in sales and the variation is `null`
- **THEN** the summary shows "Comparação indisponível: saldo de vendas negativo na semana anterior."

### Requirement: Sales gauge

The sales of the week SHALL also be drawn as the semicircular gauge of the visual proposal shown to the client: an arc from zero to a scale 25% above the larger of the two weeks' sales, rounded up to the next R$ 100.000 (never less than R$ 100.000), a needle at this week's sales, and a mark at the previous week's. The screen reader SHALL read the gauge as "Vendas da semana comparadas à semana anterior", and the numbers SHALL stay written beside it, so the gauge never carries information alone.

#### Scenario: Gauge of a week that grew

- **WHEN** the week has `41234500` cents and the previous week `38000000` cents
- **THEN** the gauge goes from zero to R$ 600.000, the needle sits at 68,7% of the arc, and the mark at 63,3%

#### Scenario: Weeks without revenue

- **WHEN** both weeks have no sales
- **THEN** the gauge goes from zero to R$ 100.000 with the needle and the mark at zero

#### Scenario: Gauge read by a screen reader

- **WHEN** a screen reader reaches the gauge
- **THEN** it reads "Vendas da semana comparadas à semana anterior"

### Requirement: Sales by salesperson

The summary SHALL show "Por vendedor" with one bar per salesperson the server lists, in the server's order (largest sales first), each with the salesperson's first name and the amount, and each bar's length proportional to the largest amount. A salesperson the server sends without a name SHALL appear as "Sem vendedor ativo". When the server lists no salesperson, the summary SHALL show "Nenhuma venda nesta semana.".

#### Scenario: Salespeople with revenue

- **WHEN** the server lists Patrícia Lima with `500000` cents and Rodrigo Alves with `250000` cents
- **THEN** the summary shows "Patrícia" with `R$ 5.000,00` first and "Rodrigo" with `R$ 2.500,00` after, with Rodrigo's bar half as long

#### Scenario: Salesperson without an active user

- **WHEN** the server lists a salesperson code with no name
- **THEN** that entry shows "Sem vendedor ativo"

#### Scenario: No revenue in the week

- **WHEN** the server lists no salesperson
- **THEN** the summary shows "Nenhuma venda nesta semana."
