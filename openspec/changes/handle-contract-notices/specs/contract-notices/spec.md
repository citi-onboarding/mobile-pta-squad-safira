## Purpose

The contracts that need a notice decision and the orders waiting for finance, on the sales manager's phone, with marking a contract notice as handled.

## ADDED Requirements

### Requirement: Notices tab with its count

The signed-in sales manager SHALL see a third tab after "Início" and "Risco", labelled "Avisos ({n})", where {n} counts the contracts and the orders the portal server lists as notices. With no notice, or before the notices are loaded, the tab SHALL read "Avisos" with no number. A screen reader SHALL read the tab as "Avisos, {n} aviso(s) pendente(s)". The count SHALL follow the list: marking a notice as handled lowers it.

#### Scenario: Count of two contracts and one order

- **WHEN** the sales manager signs in and the server lists two contracts and one order
- **THEN** the tab reads "Avisos (3)" and a screen reader reads "Avisos, 3 avisos pendentes"

#### Scenario: No notice

- **WHEN** the server lists no contract and no order
- **THEN** the tab reads "Avisos"

#### Scenario: Opening the notices tab

- **WHEN** the sales manager touches the notices tab
- **THEN** the app shows the title "Avisos" and the notices

### Requirement: Notices from the portal server

The tab SHALL read the notices from the portal server, never from the ERP, and SHALL show the contracts first and then the orders, each in the server's order. Each contract SHALL show the client's company name, "Contrato {número} · Avisar até {DD/MM/YYYY}" for a contract to warn or "Contrato {número} · Prazo de aviso vencido em {DD/MM/YYYY}" for one past its deadline, the text "Ao vencer, o cliente fica bloqueado no ERP.", and "Marcar como tratado". Each order SHALL show "Há mais de 1 dia útil", the client's company name, "Vendedor: {nome}", and the total as "R$ 1.234,56". With no notice the tab SHALL show "Nenhum aviso pendente.".

#### Scenario: Seed notices

- **WHEN** the server lists CT-SEED-03 for "Construtora Escarpa S.A." past its deadline of 2026-12-05, CT-SEED-02 for "Comercial Exemplo Ltda" to warn by 2026-12-20, and order 1042 of "Delta Construções Ltda", salesperson "Patrícia Lins", total 123456 cents
- **THEN** the tab shows "Construtora Escarpa S.A.", "Contrato CT-SEED-03 · Prazo de aviso vencido em 05/12/2026", then "Comercial Exemplo Ltda", "Contrato CT-SEED-02 · Avisar até 20/12/2026", each with "Ao vencer, o cliente fica bloqueado no ERP." and "Marcar como tratado", then "Há mais de 1 dia útil", "Delta Construções Ltda", "Vendedor: Patrícia Lins", and "R$ 1.234,56"

#### Scenario: Empty

- **WHEN** the server lists no contract and no order
- **THEN** the tab shows "Nenhum aviso pendente."

### Requirement: Mark a contract notice as handled

Touching "Marcar como tratado" SHALL ask, in the same place, "Marcar o aviso do contrato {número} como tratado?" with "Confirmar" and "Cancelar". "Cancelar" SHALL close the question and send nothing. "Confirmar" SHALL ask the server to mark that contract's notice, show that it is in progress, keep the other contracts from being marked until the server answers, and then read the notices again, so the contract leaves the list and the count. When the server refuses, the app SHALL choose the message by `codigo`, never by its text: `AVISO_JA_TRATADO` shows "Este aviso já foi tratado." and `CONTRATO_SEM_AVISO` shows "Este contrato não tem mais aviso para tratar.", and both read the notices again, keeping the message visible even when no notice is left. Any other failure, including no connection, SHALL show "Não foi possível marcar o aviso como tratado. Tente de novo." and keep the contract.

#### Scenario: Mark a notice

- **WHEN** the sales manager touches "Marcar como tratado" on CT-SEED-03 and then "Confirmar", and the server then lists only CT-SEED-02
- **THEN** the app asks the server to mark CT-SEED-03's notice and the tab shows only CT-SEED-02, with the tab reading "Avisos (1)"

#### Scenario: Cancel

- **WHEN** the sales manager touches "Marcar como tratado" and then "Cancelar"
- **THEN** the question closes, the contract stays, and nothing is sent

#### Scenario: Already handled on the portal

- **WHEN** the server refuses with `AVISO_JA_TRATADO`
- **THEN** the tab shows "Este aviso já foi tratado." and reads the notices again

#### Scenario: The last notice was already handled

- **WHEN** the server refuses with `AVISO_JA_TRATADO` and the notices read again are empty
- **THEN** "Este aviso já foi tratado." stays on the tab with "Nenhum aviso pendente."

#### Scenario: Another contract while marking

- **WHEN** the sales manager confirms CT-SEED-03 and the server has not answered
- **THEN** "Marcar como tratado" on CT-SEED-02 cannot be touched

#### Scenario: Contract without a notice

- **WHEN** the server refuses with `CONTRATO_SEM_AVISO`
- **THEN** the tab shows "Este contrato não tem mais aviso para tratar." and reads the notices again

#### Scenario: Other failure

- **WHEN** the server answers 500, or the request never reaches the server
- **THEN** the tab shows "Não foi possível marcar o aviso como tratado. Tente de novo." and keeps the contract

### Requirement: Pull to refresh, loading, error, and access-denied states of the notices

Pulling the tab down SHALL fetch the notices again, keeping the ones on screen while it runs, and the tab SHALL show "↓ Puxe para atualizar · atualizado às {HH:mm}". A failed refresh SHALL show "Não foi possível atualizar os números." and keep the list. Until the first answer, the tab SHALL show "Buscando no servidor do portal…". When the server fails, it SHALL show "Não foi possível carregar os avisos." with "Tentar de novo". When the server answers 403, it SHALL show "Acesso só para a gerência." and no notice.

#### Scenario: Refresh brings a new notice

- **WHEN** the sales manager pulls the tab down and the server now lists one more order
- **THEN** the app asks the server again and shows the new order

#### Scenario: Loading

- **WHEN** the notices were asked for and the server has not answered yet
- **THEN** the tab shows "Buscando no servidor do portal…"

#### Scenario: Server error and retry

- **WHEN** the server answers 500 and the sales manager chooses "Tentar de novo" and the server answers 200
- **THEN** the tab first shows "Não foi possível carregar os avisos." and then the notices

#### Scenario: Access denied

- **WHEN** the server answers 403
- **THEN** the tab shows "Acesso só para a gerência." and no notice

### Requirement: Last notices without connection

The app SHALL keep on the phone the last notices received, with the time they were fetched, like the other numbers (ADR 0002), and SHALL erase them on sign-out and when the server answers 401. When a request never reaches the server and notices are kept, the tab SHALL show "Sem conexão. Mostrando os números de {DD/MM/YYYY HH:mm}." with the kept notices. With nothing kept, it SHALL show "Erro ao conectar. Confira a conexão e tente novamente." with "Tentar de novo".

#### Scenario: Refresh without connection

- **WHEN** the notices fetched at `2026-12-10T12:30:00.000Z` are on screen and the sales manager pulls the tab down with no connection
- **THEN** the tab keeps the notices and shows "Sem conexão. Mostrando os números de 10/12/2026 09:30."

#### Scenario: Offline with nothing kept

- **WHEN** the request never reaches the server and no notice is kept
- **THEN** the tab shows "Erro ao conectar. Confira a conexão e tente novamente." and "Tentar de novo"

#### Scenario: Notices kept on the phone

- **WHEN** the notices are received
- **THEN** the phone's storage holds them with their fetch time, and no session data

### Requirement: Accessible notices

Every notice SHALL be read as one sentence with its parts, and every action SHALL have a button role and a label that names its contract.

#### Scenario: Screen reader reads a contract and its action

- **WHEN** a screen reader reaches CT-SEED-03 and its action
- **THEN** it reads "Construtora Escarpa S.A. Contrato CT-SEED-03 · Prazo de aviso vencido em 05/12/2026. Ao vencer, o cliente fica bloqueado no ERP." and the button "Marcar como tratado o aviso do contrato CT-SEED-03"

#### Scenario: Screen reader reads an order

- **WHEN** a screen reader reaches order 1042
- **THEN** it reads "Há mais de 1 dia útil. Delta Construções Ltda. Vendedor: Patrícia Lins. R$ 1.234,56."
