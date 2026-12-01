---
title: ADR-001
status: accepted
date: 2026-12-01
owners: [Beatriz, Safira]
tags: [security, authentication, session]
supersedes: null
superseded_by: null
---

# 0001: Session by the portal's HttpOnly cookie in the manager app

## Context

The manager app signs in against the same back end as the portal (BACK-01). The back end issues one credential only: the HttpOnly cookie `distrilux_session`, `SameSite=Lax`, `Secure` in production, renewed on every call and valid for 8 hours without use. It has no bearer token, and the project manager decided on 30/11 that nothing changes in the back end for the native app.

The app must keep the sales manager signed in after it is closed and reopened (US-016), and every later screen of the app (MOB-02, MOB-03) depends on the same session. The usual alternative in Expo apps, a token kept with `expo-secure-store`, needs a native module, a new native build, and a back end that issues tokens.

## Decision

The app keeps no credential of its own. It relies on the cookie store of the platform's `fetch`: NSHTTPCookieStorage on iOS, the cookie jar backed by `CookieManager` on Android, and the browser on web. The cookie has a `Max-Age`, so the platform keeps it across restarts and sends it on every request to the portal host.

Rules that later changes must preserve:

- Only `src/services/http/client.ts` talks to the server, and it sends `credentials: "include"` so the web build sends the cookie too.
- The app never reads, copies, logs, or stores the session token or the password, and adds no `Authorization` header.
- The app learns who is signed in only from `GET /auth/me`, and ends the session only with `POST /auth/logout`.
- `expo-secure-store` is not added for the session.

## Consequences

### Positive

- No native dependency and no new build: the change ships as JavaScript and runs in Expo Go.
- The token never reaches JavaScript, so a script injected in the app cannot read it.
- The back end keeps a single authentication path for the portal and the app, with the same expiry and the same renewal.

### Negative

- The session depends on the platform's cookie store, which the app does not control. If Android drops the cookie when the app is killed right after the sign-in, the person signs in again.
- Expo web needs the web origin in the back end's `CORS_ORIGINS` and the same site as the back end for the `SameSite=Lax` cookie.
- Phones on the local network reach the back end over plain HTTP in development; production must use HTTPS, where the cookie is `Secure`.

## Alternatives considered

### Bearer token in `expo-secure-store`

Rejected: needs a native module and a new build, a back end change to issue and accept tokens (out of the project manager's decision of 30/11), and puts the token within reach of JavaScript.

### Storing the password to sign in again silently

Rejected: never acceptable for a credential.

## References

- OpenSpec change `add-manager-sign-in-and-weekly-summary` (task MOB-01).
- Back end change of BACK-01 (session cookie) and `openapi.json` routes `/auth/login`, `/auth/me`, `/auth/logout`.
- `docs/changes/add-manager-sign-in-and-weekly-summary.md`.
