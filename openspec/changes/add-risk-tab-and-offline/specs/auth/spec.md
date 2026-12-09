## MODIFIED Requirements

### Requirement: Session restored on startup

On startup, the app SHALL ask the portal server whether a session exists, and SHALL show nothing that depends on the answer until it arrives. A sales manager session SHALL open the weekly summary without asking for the password again, so the session lasts across closing and reopening the app until the server expires it (8 hours without use). No session (401) SHALL open the sign-in. A session of another role SHALL be signed out and SHALL open the sign-in with "Acesso só para a gerência.". A session of another role, or no session, SHALL also erase every number kept on the phone. When the session check fails (no connection, a server error, or too many requests) and numbers are kept on the phone, the app SHALL open, or keep open, the weekly summary with the kept numbers, without the greeting; once a later request reaches the server, the app SHALL ask for the session again and greet the sales manager. When the server cannot be reached and no numbers are kept, the app SHALL show "Erro ao conectar. Confira a conexão e tente novamente." and SHALL offer "Tentar de novo".

#### Scenario: Reopened with a valid session

- **WHEN** the app starts and the server answers that a sales manager is signed in
- **THEN** the app opens the weekly summary without asking for the password

#### Scenario: Started without a session

- **WHEN** the app starts with numbers kept on the phone and the server answers 401
- **THEN** the app erases the kept numbers and opens the sign-in

#### Scenario: Started with a session of another role

- **WHEN** the app starts with numbers kept on the phone and the server answers that a salesperson is signed in
- **THEN** the app signs the session out on the server, erases the kept numbers, and opens the sign-in with "Acesso só para a gerência."

#### Scenario: Started without connection

- **WHEN** the app starts, the request to the server never arrives, and no numbers are kept on the phone
- **THEN** the app shows "Erro ao conectar. Confira a conexão e tente novamente." and offers "Tentar de novo", which asks the server again

#### Scenario: Started without connection with kept numbers

- **WHEN** the app starts, the request to the server never arrives, and a weekly summary is kept on the phone
- **THEN** the app opens the weekly summary with the kept numbers and the tabs, and shows no greeting

#### Scenario: Connection back after an offline start

- **WHEN** the app opened the kept numbers without connection and the sales manager pulls the summary down once the server can be reached
- **THEN** the app asks the server for the session again and shows "Olá, Fernanda"

#### Scenario: Server error on the session check after an offline start

- **WHEN** the app opened the kept numbers without connection and the session check asked again answers 503 or 429
- **THEN** the app keeps the kept numbers on screen and does not show the connection failure

#### Scenario: Another role found after an offline start

- **WHEN** the app opened the kept numbers without connection and the session check asked again finds a session of another role
- **THEN** the app erases the kept numbers and opens the sign-in

### Requirement: Sign-out

The app SHALL let the signed-in person sign out. Signing out SHALL end the session on the portal server, SHALL erase every number kept on the phone, and SHALL open the sign-in only after they are erased; a pending write of the kept numbers SHALL NOT bring them back. If the server cannot be reached, the app SHALL still erase the kept numbers and open the sign-in.

#### Scenario: Sales manager signs out

- **WHEN** the sales manager chooses "Sair"
- **THEN** the app ends the session on the server, erases the kept numbers, and opens the sign-in

#### Scenario: Sign-out without connection

- **WHEN** the sales manager chooses "Sair" and the request never reaches the server
- **THEN** the app erases the kept numbers and opens the sign-in

## ADDED Requirements

### Requirement: Kept numbers erased when the session ends

When the portal server answers 401 to a request, the app SHALL erase every number kept on the phone together with the session. After a sign-out or the end of a session, a person who signs in, with any account, SHALL see no number fetched in the previous session. The session itself MUST NOT be written to the phone's storage; only the numbers and the time they were fetched are kept.

#### Scenario: Another account after signing out

- **WHEN** Fernanda signs out and another sales manager signs in on the same phone while the server has not answered the summary yet
- **THEN** the app shows "Buscando no servidor do portal…", none of Fernanda's numbers, and keeps none of them on the phone

#### Scenario: Session expired erases the kept numbers

- **WHEN** the server answers 401 to the weekly summary
- **THEN** the app opens the sign-in and no number stays kept on the phone

#### Scenario: Session never kept

- **WHEN** the sales manager signs in and the weekly summary is kept on the phone
- **THEN** the phone's storage holds the summary and its fetch time, and no session data
