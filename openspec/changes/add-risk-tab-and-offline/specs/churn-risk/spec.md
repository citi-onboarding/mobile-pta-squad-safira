## Purpose

Shows the sales manager, on the phone, the clients at high and medium churn risk of the latest weekly calculation and the main reason of each, read from the portal server, so she can follow up away from the office (PRD F16, RN-14, RN-20).

## ADDED Requirements

### Requirement: Risk tab next to the weekly summary

The signed-in sales manager SHALL see two tabs, "Início" with the weekly summary and "Risco" with the clients at churn risk, and SHALL move between them by touching the tab. The tab bar SHALL stay clear of the system navigation area.

#### Scenario: Tabs after signing in

- **WHEN** the sales manager signs in
- **THEN** the app shows the weekly summary with the tabs "Início" and "Risco"

#### Scenario: Opening the risk tab

- **WHEN** the sales manager touches "Risco"
- **THEN** the app shows "Clientes em risco"

### Requirement: Clients at risk from the portal server

The tab SHALL read the clients at risk from the portal server, never from the ERP, with no filter, and SHALL list them in the server's order. Each client SHALL show the band as "Alto" or "Médio", the client's company name, the salesperson's first name followed by "· última compra em {DD/MM/YYYY}", and the main reason. The salesperson's first name SHALL come from the portal user's name and, when the server sends none, from the salesperson's name in the ERP. When the server sends no last purchase, the line SHALL show "· sem compra registrada". When the server marks the contact as overdue, the client SHALL also show "Contato atrasado". When the latest contact has a result, the client SHALL show "Contato em {DD/MM}: {result}", with the portal's labels (Vai voltar a comprar, Sem interesse, Problema com a DistriLux, Não atendeu, Cliente perdido); a contact recorded before results existed (`resultado` null) SHALL show no contact line.

#### Scenario: Seed clients at risk

- **WHEN** the server lists C9001 "Construtora Exemplo Ltda" at high risk, salesperson "Patrícia", last purchase on `2026-09-24`, and reason "Está há 75 dias sem comprar.", then C9005 "Elétrica Exemplo Ltda" at medium risk with reason "Comprou 40% menos nos últimos 3 meses."
- **THEN** the tab shows "Alto", "Construtora Exemplo Ltda", "Patrícia · última compra em 24/09/2026", and "Está há 75 dias sem comprar." first, then "Médio", "Elétrica Exemplo Ltda", and "Comprou 40% menos nos últimos 3 meses."

#### Scenario: Salesperson without a portal user

- **WHEN** a client's salesperson has no portal user and the salesperson's name in the ERP is "Rodrigo Alves"
- **THEN** the client shows "Rodrigo · última compra em …"

#### Scenario: No last purchase

- **WHEN** the server sends no last purchase for a client
- **THEN** the client shows "{first name} · sem compra registrada"

#### Scenario: Overdue contact

- **WHEN** the server marks a high-risk client's contact as overdue
- **THEN** that client shows "Contato atrasado", and a client not marked does not

#### Scenario: Recorded contact with a result

- **WHEN** the latest contact of a client was recorded on 08/12 with the result `VAI_VOLTAR_A_COMPRAR`
- **THEN** that client shows "Contato em 08/12: Vai voltar a comprar"

#### Scenario: Contact recorded before results existed

- **WHEN** the latest contact of a client has no result
- **THEN** that client shows no contact line

### Requirement: Calculation date and empty states

The tab SHALL show "Calculado em {DD/MM/YYYY}" with the date of the latest calculation in America/Recife. When the latest calculation is more than 7 days (7 × 24 hours) older than the phone's current time, it SHALL show "O cálculo desta semana não rodou. Mostrando o de {DD/MM/YYYY}." instead. When the server reports no calculation, it SHALL show only "O risco ainda não foi calculado.". When a calculation exists and no client is at high or medium risk, it SHALL show "Nenhum cliente em risco alto ou médio.".

#### Scenario: Recent calculation

- **WHEN** the latest calculation was on `2026-12-07T09:00:00.000Z` and the phone's time is `2026-12-08T12:00:00.000Z`
- **THEN** the tab shows "Calculado em 07/12/2026"

#### Scenario: Calculation older than 7 days

- **WHEN** the latest calculation was on `2026-11-30T09:00:00.000Z` and the phone's time is `2026-12-08T12:00:00.000Z`
- **THEN** the tab shows "O cálculo desta semana não rodou. Mostrando o de 30/11/2026." and the clients of that calculation

#### Scenario: Never calculated

- **WHEN** the server reports no calculation
- **THEN** the tab shows "O risco ainda não foi calculado." and no client

#### Scenario: No client at risk

- **WHEN** the server reports a calculation and no client
- **THEN** the tab shows "Calculado em {date}" and "Nenhum cliente em risco alto ou médio."

### Requirement: Pull to refresh the clients at risk

Pulling the tab down SHALL fetch the clients at risk from the portal server again. While it refreshes, the clients already on screen SHALL stay visible; when it finishes, the list and the fetch time SHALL be the new ones. The tab SHALL show "↓ Puxe para atualizar · atualizado às {HH:mm}" with the time of the last fetch. If the refresh fails with a server error, the app SHALL show "Não foi possível atualizar os números." as an alert and keep the list on screen.

#### Scenario: Refresh brings a new list

- **WHEN** the sales manager pulls the tab down and the server now lists one more client
- **THEN** the app asks the server again and shows the new client and the new fetch time

#### Scenario: Refresh fails

- **WHEN** the sales manager pulls the tab down and the server answers 500
- **THEN** the app keeps the list on screen and shows "Não foi possível atualizar os números."

### Requirement: Loading, error, and access-denied states of the risk tab

Until the first answer arrives, the tab SHALL show "Buscando no servidor do portal…". When the server fails, it SHALL show "Não foi possível carregar os clientes em risco." with "Tentar de novo", which asks the server again. When the request never reaches the server and no list is kept, it SHALL show "Erro ao conectar. Confira a conexão e tente novamente." with "Tentar de novo". When the server answers 403, it SHALL show "Acesso só para a gerência." and no client.

#### Scenario: Loading

- **WHEN** the list was asked for and the server has not answered yet
- **THEN** the tab shows "Buscando no servidor do portal…"

#### Scenario: Server error and retry

- **WHEN** the server answers 500 and the sales manager chooses "Tentar de novo" and the server answers 200
- **THEN** the tab first shows "Não foi possível carregar os clientes em risco." and then the clients

#### Scenario: Offline with nothing kept

- **WHEN** the request never reaches the server and no list is kept on the phone
- **THEN** the tab shows "Erro ao conectar. Confira a conexão e tente novamente." and "Tentar de novo", and no client

#### Scenario: Access denied

- **WHEN** the server answers 403
- **THEN** the tab shows "Acesso só para a gerência." and no client

### Requirement: Last clients at risk without connection

The app SHALL keep on the phone the last list of clients at risk received from the server, with the time it was fetched, including after the app is closed. A request that fails SHALL NOT replace the kept copy with a failure: after the app is closed and opened again, the kept numbers SHALL show as the last numbers received, with no failure message until a new request fails. Numbers the server refused (401 or 403) SHALL NOT be kept. When a request never reaches the server and a list is kept, the tab SHALL show "Sem conexão. Mostrando os números de {DD/MM/YYYY HH:mm}." as an alert, with the fetch time in America/Recife, and the kept list.

#### Scenario: Reopened without connection

- **WHEN** the list was fetched at `2026-12-08T12:30:00.000Z`, the app is closed, and it is opened again with no connection
- **THEN** the tab shows "Sem conexão. Mostrando os números de 08/12/2026 09:30." and the kept clients

#### Scenario: Reopened after a failed refresh

- **WHEN** a refresh failed while numbers were on screen, and the app is closed and opened again while the server has not answered yet
- **THEN** the app shows the kept numbers and neither "Não foi possível atualizar os números." nor the offline message

#### Scenario: Refresh without connection

- **WHEN** the list is on screen and the sales manager pulls the tab down with no connection
- **THEN** the tab keeps the list and shows "Sem conexão. Mostrando os números de {fetch time}."

### Requirement: Accessible risk tab

Every state message SHALL be written as text, the band and "Contato atrasado" SHALL be read as words, and every button and tab SHALL have an accessible role and label.

#### Scenario: Screen reader reads a client

- **WHEN** a screen reader reaches a client at risk
- **THEN** it reads the band, the company name, the salesperson and last purchase, the reason, and "Contato atrasado" when shown
