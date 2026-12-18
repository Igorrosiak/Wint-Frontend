# ADR-0002: Keep the session in memory and restore it from an HttpOnly cookie

- Status: accepted
- Date: 2026-12-18

## Context

The legacy app kept the refresh token and user in `localStorage`, attached the access token through an Axios interceptor registered on every login, and lost the token on reload.

## Decision

- The access token and current user live in a module-level store (`shared/api/session.ts`) read by React through `useSyncExternalStore`.
- The refresh token is an `HttpOnly; SameSite=Strict` cookie set by the API; JavaScript never sees it.
- On start, `SessionGate` calls `/auth/refresh` once, which restores both the token and the user.
- `authFetch` retries a 401 after a refresh; concurrent callers share a single refresh request.
- In development the Vite proxy, and in production nginx, serve the API on the same origin.

## Alternatives considered

- *React context for the session*: the HTTP client needs the token outside React, and context changes re-render the tree.
- *Token in `localStorage`*: readable by any injected script.

## Consequences

- An XSS bug cannot exfiltrate a long-lived credential.
- One extra request on page load, which also returns the user.
- Same-origin deployment is a requirement (documented and provided by the nginx image).
