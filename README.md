# Wint Frontend

[![CI](https://github.com/Igorrosiak/Wint-Frontend/actions/workflows/ci.yml/badge.svg)](https://github.com/Igorrosiak/Wint-Frontend/actions/workflows/ci.yml)

Web app for **Wint**, a social network where tech professionals publish their portfolio and talk about their work. The API is in [Wint-API](https://github.com/Igorrosiak/Wint-API).

![Wint feed: posts from people you follow, suggestions and trending tags](docs/images/feed.png)

> **An old project, rebuilt to the standard I work at today.** Wint started in 2022 as a course project. In 2026 I treated it like an inherited production system: catalogued every issue, moved it off the deprecated toolchain and rebuilt it on a typed API contract, with rules that fail the build when the architecture slips. The original code is preserved at tag [`legacy-baseline`](../../tree/legacy-baseline); the [modernization log](docs/modernization-log.md) maps each problem to its fix.

| | Before (`legacy-baseline`) | Now |
|---|---|---|
| Toolchain | Create React App, React 18, TypeScript 4.9 | Vite, React 19, TypeScript 5.9 strict |
| API calls | Axios by hand, about 20 to endpoints that did not exist | Client typed from the OpenAPI contract: a wrong call doesn't compile |
| Session | Tokens in `localStorage` | Access token in memory, refresh token in an `HttpOnly` cookie |
| Feed | Mock data in the browser | Real posts, likes, comments, notifications and messages, live |
| Tests | None | 146 unit and component tests, 10 end-to-end journeys |

## What it does

- **Portfolio**: skills, projects, experience, articles, recommendations and GitHub repositories, with a public page and a PDF résumé
- **Social feed**: cursor-paged infinite scroll, optimistic likes and follows with rollback, mentions, hashtags, people search
- **Live**: notifications over Server-Sent Events and direct messages over WebSocket, with "typing" and "seen"
- **Trust and safety**: email verification, reports, blocking, a moderation queue, account deactivation and deletion

<table>
  <tr>
    <td width="50%"><img src="docs/images/profile.png" alt="Profile with followers, résumé and sections"></td>
    <td width="50%"><img src="docs/images/messages.png" alt="Direct messages: inbox and open conversation"></td>
  </tr>
  <tr>
    <td><img src="docs/images/notifications.png" alt="Notifications inbox with unread items"></td>
    <td><img src="docs/images/moderation.png" alt="Moderation queue with an open report"></td>
  </tr>
</table>

### Before and after

The same screens in the 2023 version (commit [`c868f4a`](../../tree/c868f4a), with the 2023 API) and today, with the same demo profile. The 2023 sign-in never finished a session, and the profile showed sample data written into the components, so what you see on the left is what that version could show.

![Sign-in, 2023 and 2026](docs/screenshots/antes-depois-entrar.png)

![Profile, 2023 and 2026](docs/screenshots/antes-depois-perfil.png)

![Sign-in and profile on a phone, 2023 and 2026](docs/screenshots/antes-depois-celular.png)

## How it is built

- **Contract first**: types generated from the API's OpenAPI spec; CI fails if they drift ([ADR-0001](docs/adr/0001-contract-first-api-client.md))
- **Session that survives real life**: tabs take turns to renew it, and a dropped connection never signs anyone out ([ADR-0002](docs/adr/0002-in-memory-session.md))
- **Feature-based architecture** with boundaries checked on every build ([architecture](docs/architecture.md))
- **Quality gates**: no god files, dependency rules, strict types, ≥ 80% coverage, currently ~92% ([rules](docs/architecture-rules.md))
- **End-to-end tests** with Playwright against the production images of both repos, on every PR ([e2e](docs/e2e.md))

**Stack:** React 19 · TypeScript 5.9 (strict) · Vite · TanStack Query · React Router · React Hook Form + Zod · Tailwind CSS 4 · Vitest + MSW · Playwright · GitHub Actions

## Try it

The whole system with demo data. Needs only Docker; the first build takes a few minutes:

```bash
git clone https://github.com/Igorrosiak/Wint-Frontend.git && cd Wint-Frontend
docker compose -f compose.demo.yaml up --build --wait
```

Open http://localhost:8088 and sign in as `demo@wint.dev` / `wint-demo-2026` (or `moderacao@wint.dev`, same password, for the moderation queue).

## Develop

```bash
npm ci && npm run dev   # http://localhost:5173, needs the API on :8080
npm run verify          # everything CI checks
```

Testing, API client generation and Docker: [local development](docs/local-development.md).
