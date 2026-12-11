# auth Specification

## Purpose

Lets the sales manager sign in to the manager app with the portal's email and password, keeps the session between uses, keeps every other role out, and signs out (US-016, RN-08, RN-14).

## Requirements

### Requirement: Sign-in with the portal credentials

The app SHALL sign in with the same email and password as the portal, sent to the portal server, and SHALL then ask the server who the signed-in person is to learn the name and the role. The app MUST NOT call the ERP. Before sending, the app SHALL check the fields as the portal does, and SHALL show each problem under its field: an empty email MUST show "Preencha o e-mail.", an email without the shape `name@domain.tld` MUST show "Digite um e-mail válido, como nome@distrilux.com.br.", and an empty password MUST show "Preencha a senha.". While the sign-in runs, the sign-in button SHALL be unavailable and show that the sign-in is in progress, so it cannot be sent twice.

#### Scenario: Sales manager signs in

- **WHEN** a person with the `GERENTE` role enters a correct email and password and confirms
- **THEN** the app sends them to the portal server, learns the name and the role from it, and shows the weekly summary greeting that person by name

#### Scenario: Sign-in in progress

- **WHEN** the sign-in was confirmed and the server has not answered yet
- **THEN** the sign-in button is unavailable and says the sign-in is in progress

#### Scenario: Empty fields

- **WHEN** the person confirms with the email and the password empty
- **THEN** the app sends nothing to the server and shows "Preencha o e-mail." and "Preencha a senha."

#### Scenario: Email without a valid shape

- **WHEN** the person confirms with the email `fernanda@distrilux` and a password
- **THEN** the app sends nothing to the server and shows "Digite um e-mail válido, como nome@distrilux.com.br."

### Requirement: Sign-in errors

The app SHALL tell the person why a sign-in failed without saying which credential was wrong. Rejected credentials (401) MUST show "E-mail ou senha incorretos.". Too many attempts (429) MUST show "Muitas tentativas. Aguarde um minuto e tente novamente.", the same text as the portal. Any other failure, including no connection, MUST show "Não foi possível entrar. Tente novamente.". The typed email SHALL stay in the field after an error.

#### Scenario: Wrong email or password

- **WHEN** the server answers the sign-in with 401
- **THEN** the app shows "E-mail ou senha incorretos." and keeps the typed email

#### Scenario: Too many attempts

- **WHEN** the server answers the sign-in with 429
- **THEN** the app shows "Muitas tentativas. Aguarde um minuto e tente novamente."

#### Scenario: Server error or no connection

- **WHEN** the server answers the sign-in with 500, or the request never reaches the server
- **THEN** the app shows "Não foi possível entrar. Tente novamente."

### Requirement: Only the sales manager gets in

The app SHALL let in only the `GERENTE` role. When the signed-in person has any other role, the app MUST sign the session out on the server, MUST NOT show any weekly number, and SHALL show "Acesso só para a gerência." (US-016).

#### Scenario: Salesperson tries to sign in

- **WHEN** a person with the `VENDEDOR` role signs in with a correct email and password
- **THEN** the app signs the session out on the server, stays on the sign-in, and shows "Acesso só para a gerência."

#### Scenario: Trying again after being refused

- **WHEN** a salesperson was refused and the person confirms the sign-in again, even with empty fields
- **THEN** "Acesso só para a gerência." disappears until the server answers again

#### Scenario: Finance or administrator tries to sign in

- **WHEN** a person with the `FINANCEIRO` or the `ADMINISTRADOR` role signs in with a correct email and password
- **THEN** the app signs the session out on the server and shows "Acesso só para a gerência."

### Requirement: Session restored on startup

On startup, the app SHALL ask the portal server whether a session exists, and SHALL show nothing that depends on the answer until it arrives. A sales manager session SHALL open the weekly summary without asking for the password again, so the session lasts across closing and reopening the app until the server expires it (8 hours without use). No session (401) SHALL open the sign-in. A session of another role SHALL be signed out and SHALL open the sign-in with "Acesso só para a gerência.". When the server cannot be reached, the app SHALL show "Erro ao conectar. Confira a conexão e tente novamente." and SHALL offer "Tentar de novo".

#### Scenario: Reopened with a valid session

- **WHEN** the app starts and the server answers that a sales manager is signed in
- **THEN** the app opens the weekly summary without asking for the password

#### Scenario: Started without a session

- **WHEN** the app starts and the server answers 401
- **THEN** the app opens the sign-in

#### Scenario: Started with a session of another role

- **WHEN** the app starts and the server answers that a salesperson is signed in
- **THEN** the app signs the session out on the server and opens the sign-in with "Acesso só para a gerência."

#### Scenario: Started without connection

- **WHEN** the app starts and the request to the server never arrives
- **THEN** the app shows "Erro ao conectar. Confira a conexão e tente novamente." and offers "Tentar de novo", which asks the server again

### Requirement: Session expired while in use

When the portal server answers 401 to a request made with the session, the app SHALL treat the session as over and SHALL open the sign-in.

#### Scenario: Session expired

- **WHEN** the sales manager is on the weekly summary and the server answers 401 to the summary request
- **THEN** the app opens the sign-in

### Requirement: Sign-out

The app SHALL let the signed-in person sign out. Signing out SHALL end the session on the portal server and SHALL open the sign-in. If the server cannot be reached, the app SHALL still open the sign-in.

#### Scenario: Sales manager signs out

- **WHEN** the sales manager chooses "Sair"
- **THEN** the app ends the session on the server and opens the sign-in

#### Scenario: Sign-out without connection

- **WHEN** the sales manager chooses "Sair" and the request never reaches the server
- **THEN** the app opens the sign-in

### Requirement: Session kept by the device

The session SHALL travel only as the portal's HttpOnly session cookie kept by the device's cookie store. The app MUST NOT read, copy, or store the session token, and MUST NOT write the password anywhere. On the web build, every request SHALL include the browser's cookies for the portal server.

#### Scenario: Requests carry the session cookie

- **WHEN** the app makes any request to the portal server, on Android, iOS, or web
- **THEN** the request is sent with the device's cookies for that server and with no session token added by the app

### Requirement: Accessible sign-in

Every field and button of the sign-in SHALL have an accessible role and label, and every error SHALL be written as text, never shown by color alone. An error message SHALL be announced by the screen reader when it appears, on Android and on iOS.

#### Scenario: Screen reader reads the sign-in

- **WHEN** a screen reader goes through the sign-in
- **THEN** it reads the email field, the password field, and the sign-in button by their labels, and announces any error message as an alert
