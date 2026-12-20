# Wint Frontend

[![CI](https://github.com/Igorrosiak/Wint-Frontend/actions/workflows/ci.yml/badge.svg)](https://github.com/Igorrosiak/Wint-Frontend/actions/workflows/ci.yml)

Web app for **Wint**, a social network where tech professionals publish their portfolio: skills, projects, work experience, articles and recommendations.

> **A legacy modernization case study.** Wint started in 2022 as a course project. In 2026 I treated it like an inherited production system: catalogued every issue, moved it off the deprecated toolchain, rebuilt it on a typed API contract and locked the new architecture in with rules the build enforces. The original code is preserved at tag [`legacy-baseline`](../../tree/legacy-baseline); the [modernization log](docs/modernization-log.md) maps each problem to its fix.

**Stack:** React 19 · TypeScript 5.9 (strict) · Vite · TanStack Query · React Router · React Hook Form + Zod · Tailwind CSS 4 · Vitest + MSW · GitHub Actions

## Highlights

- **Contract-first API client**: types generated from the API's OpenAPI spec, so a wrong call doesn't compile ([ADR-0001](docs/adr/0001-contract-first-api-client.md))
- **Secure session**: access token in memory only, refresh token in an `HttpOnly` cookie ([ADR-0002](docs/adr/0002-in-memory-session.md))
- **A real social feed**: infinite scroll over cursor pages, optimistic likes and follows with rollback, comments, people search and profile photos
- **Live notifications** over Server-Sent Events, with reconnection, a "N novos posts" pill and an unread badge kept in sync across tabs
- **End-to-end tests** with Playwright against the production images of both repos, in CI on every PR ([e2e](docs/e2e.md))
- **Feature-based architecture** with boundaries checked on every build ([architecture](docs/architecture.md))
- **Quality gates that fail the build**: no god files, dependency rules, strict types, ≥ 80% coverage ([rules](docs/architecture-rules.md))

## Quick start

```bash
npm ci && npm run dev   # http://localhost:5173, needs the API on :8080
```

Testing, API client generation and Docker: [local development](docs/local-development.md).

API: [Wint-API](https://github.com/Igorrosiak/Wint-API)
