---
title: ADR-002
status: proposed
date: 2026-12-08
owners: [Gabriel, Safira]
tags: [security, privacy, offline, storage]
supersedes: null
superseded_by: null
---

# 0002: Last numbers kept on the phone until the session ends

## Context

The sales manager app must show the last numbers with the time they were fetched when the phone has no connection (PRD F16, criterion 5; task S3T13, MOB-02). Until now nothing from the portal server stayed on the phone: the session is the HttpOnly cookie kept by the device (ADR 0001), and every number lived in memory. Keeping the weekly sales and the clients at churn risk on the phone puts DistriLux's commercial data outside the server, on a device that can be lost or shared. The card asks for the TanStack Query persister on AsyncStorage, the numbers erased on sign-out, and the session never written to AsyncStorage. It does not say how long the numbers stay valid.

## Decision

The app keeps, in AsyncStorage, only the last answer of `GET /painel/semana` and of `GET /clientes-em-risco`, with the time each was fetched, through the TanStack Query persister.

Rules that later changes must preserve:

- Only the queries listed in the persister's filter are written. The session query, the user's name and role, the cookie, and the password are never written.
- The kept numbers are erased at once on sign-out, on any 401 from the server, and when the startup finds no session or another role, before the sign-in opens.
- Only the last numbers received are kept: a failed refresh is written as its data, never as a failure.
- The numbers have no validity of their own: they stay until the session ends, because the PRD asks for "the last stored data" and sets no limit. Every screen that shows kept numbers shows the time they were fetched.
- With no connection on startup, the app opens the kept numbers only when some are kept; their existence means the last person was a sales manager whose session did not end.
- A change to the shape of a kept answer changes the persister's `buster`, which drops the old cache.

## Consequences

### Positive

- The sales manager sees the last numbers and their time without a connection, including after closing the app.
- One mechanism for both tabs and for future ones (E03), with no hand-written storage code.
- The session boundary of ADR 0001 stays intact.

### Negative

- A lost phone shows the last numbers until the next request reaches the server and gets a 401, or until someone signs out. AsyncStorage is not encrypted.
- A new native dependency (`@react-native-async-storage/async-storage`): standalone builds need a new native build. It runs in Expo Go for SDK 58.
- Opening offline shows no greeting, because the name is not kept; it comes back once a request reaches the server.
- A write already in flight when the session ends can land after the erase. The next throttled write, about one second later, replaces it with no numbers, so the window is about one second.

## Alternatives considered

### Validity of 24 hours (the persister's default)

Not selected: the card and the PRD set no limit, and the numbers would disappear after a day without connection, against "os últimos dados armazenados". The project manager can still choose a limit; it is one option of the persister.

### Encrypted storage (`expo-secure-store`)

Not selected: the card asks for AsyncStorage, `expo-secure-store` has a small size limit per item, and ADR 0001 keeps `expo-secure-store` out of the app.

### Keeping the name and role to greet the sales manager offline

Not selected: the card says only the numbers go to AsyncStorage.

## References

- OpenSpec change `add-risk-tab-and-offline` (task S3T13, MOB-02), `design.md` D4, D7, and D8.
- ADR 0001, session by the portal's HttpOnly cookie.
- `docs/changes/add-risk-tab-and-offline.md` (at consolidation).
