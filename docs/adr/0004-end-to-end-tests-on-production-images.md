# ADR-0004: End-to-end tests against the production images

- Status: accepted
- Date: 2026-12-19

## Context

Unit and component tests mock the API (MSW), and the API's integration tests have no browser. Neither catches what breaks between them: the nginx proxy, cookies and CSRF across the real origin, emails with links, live events through the proxy, two people interacting. The first run of these tests found such a bug: behind nginx on a non-default port, every login failed with a CORS 403, because the proxy dropped the port from the `Host` header.

## Decision

- **Playwright**, driving Chromium, in `e2e/`. A handful of journeys that cross the whole system: sign up and verify the email, reset a forgotten password, a follow and a like arriving live in another browser, a report removed by a moderator, a block hiding posts. Detailed rules stay in the unit and API tests.
- **Against the images that ship**: `e2e/compose.yaml` builds the API from the Wint-API repository and the front-end from its production `Dockerfile` (nginx), with PostgreSQL, S3Mock and Mailpit, as project `wint-e2e` on its own ports, so it runs next to the development stack.
- **Every test creates its own fictional users** (random suffixes), so tests run in parallel and never depend on each other or on seed data. Emails are read from Mailpit's API. Moderators are promoted with SQL, as in production, never through the API.
- **Assert on what users see**, through roles and labels (`getByRole`, `getByLabel`), not CSS selectors. Wait for outcomes, never for time.
- **In CI**, after `verify`, with the API branch of the same name when one exists, so paired front-end and API changes are tested together. Failures upload the trace, video and screenshots.

## Consequences

- The job takes a few minutes (it builds both images). It runs on every PR anyway: these are the regressions that hurt most.
- Only Chromium in CI; Firefox and WebKit are one line in `playwright.config.ts` when needed.
