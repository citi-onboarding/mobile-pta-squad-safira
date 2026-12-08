## MODIFIED Requirements

### Requirement: Clients at churn risk

The summary SHALL show "Clientes em risco" with "{alto} alto · {médio} médio" and "Calculado em {DD/MM/YYYY}" from the latest calculation (RN-20), and "Toque para ver o motivo de cada um". While the server sends no calculation time, because the risk was never calculated, the summary SHALL show "O risco ainda não foi calculado." instead of the counts, the same text as the portal. Touching "Clientes em risco" SHALL open the risk tab. It SHALL be read by a screen reader as a button.

#### Scenario: Risk calculated

- **WHEN** the server sends 3 high, 4 medium, and a calculation on `2026-11-30T12:00:00.000Z`
- **THEN** the summary shows "3 alto · 4 médio", "Calculado em 30/11/2026", and "Toque para ver o motivo de cada um"

#### Scenario: Risk never calculated

- **WHEN** the server sends no calculation time
- **THEN** the summary shows "O risco ainda não foi calculado." and does not show "0 alto · 0 médio"

#### Scenario: Touching the clients at risk

- **WHEN** the sales manager touches "Clientes em risco"
- **THEN** the app opens the risk tab

### Requirement: Pull to refresh

Pulling the summary down SHALL fetch the weekly summary from the portal server again, never from the ERP. While it refreshes, the numbers already on screen SHALL stay visible; when it finishes, the numbers and the fetch time SHALL be the new ones. If the refresh fails with an answer from the server, the app SHALL show "Não foi possível atualizar os números." as an alert the screen reader announces, and keep the numbers already on screen. If the refresh never reaches the server, the app SHALL show the offline message of "Last numbers without connection" instead.

#### Scenario: Refresh brings new numbers

- **WHEN** the sales manager pulls the summary down and the server now sends a higher revenue
- **THEN** the app asks the server again and shows the new revenue and the new fetch time

#### Scenario: Refresh fails

- **WHEN** the sales manager pulls the summary down and the server answers 500
- **THEN** the app keeps the numbers on screen and shows "Não foi possível atualizar os números."

### Requirement: Loading, error, offline, and access-denied states

Until the first answer arrives, the summary SHALL show "Buscando no servidor do portal…". When the server fails, it SHALL show "Não foi possível carregar os números da semana." with "Tentar de novo", which asks the server again. When the request never reaches the server and no numbers are kept on the phone, it SHALL show only the message "Erro ao conectar. Confira a conexão e tente novamente." with "Tentar de novo", and no numbers. When the server answers 403, it SHALL show "Acesso só para a gerência." and no numbers.

#### Scenario: Loading

- **WHEN** the summary was asked for and the server has not answered yet
- **THEN** the app shows "Buscando no servidor do portal…"

#### Scenario: Server error and retry

- **WHEN** the server answers the summary with 500 and the sales manager then chooses "Tentar de novo" and the server answers 200
- **THEN** the app first shows "Não foi possível carregar os números da semana." and then the weekly numbers

#### Scenario: Offline

- **WHEN** the request for the summary never reaches the server and no numbers are kept on the phone
- **THEN** the app shows "Erro ao conectar. Confira a conexão e tente novamente." and "Tentar de novo", and no number

#### Scenario: Access denied

- **WHEN** the server answers the summary with 403
- **THEN** the app shows "Acesso só para a gerência." and no number

## ADDED Requirements

### Requirement: Last numbers without connection

The app SHALL keep on the phone the last weekly summary received from the server, with the time it was fetched, including after the app is closed. A request that fails SHALL NOT replace the kept copy with a failure: after the app is closed and opened again, the kept numbers SHALL show as the last numbers received, with no failure message until a new request fails. When a request never reaches the server and a summary is kept, the summary SHALL show "Sem conexão. Mostrando os números de {DD/MM/YYYY HH:mm}." as an alert, with the fetch time in America/Recife, and the kept numbers.

#### Scenario: Reopened without connection

- **WHEN** the summary was fetched at `2026-12-08T12:30:00.000Z`, the app is closed, and it is opened again with no connection
- **THEN** the summary shows "Sem conexão. Mostrando os números de 08/12/2026 09:30." and the kept numbers

#### Scenario: Reopened after a failed refresh

- **WHEN** a refresh failed while numbers were on screen, and the app is closed and opened again while the server has not answered yet
- **THEN** the app shows the kept numbers and neither "Não foi possível atualizar os números." nor the offline message

#### Scenario: Refresh without connection

- **WHEN** the numbers are on screen and the sales manager pulls the summary down with no connection
- **THEN** the summary keeps the numbers and shows "Sem conexão. Mostrando os números de {fetch time}." instead of "Não foi possível atualizar os números."
