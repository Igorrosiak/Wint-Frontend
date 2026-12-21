# Local development

Requires Node.js 24 and a running [Wint-API](https://github.com/Igorrosiak/Wint-API) on port 8080 (`./mvnw spring-boot:run -Dspring-boot.run.profiles=local`).

```bash
npm ci
npm run dev        # http://localhost:5173, /api proxied to http://localhost:8080
```

The proxy keeps the browser on a single origin, so the `HttpOnly` refresh cookie works with no CORS configuration.

Emails the API sends (password reset, email verification) are caught by Mailpit: open http://localhost:8025 and click the link.

## Tests

```bash
npm test               # once
npm run test:watch     # watch mode
npm run verify         # typecheck, lint, dependency rules, coverage, build
```

Tests render the real route table and mock the network with MSW (`src/test/server.ts`). Any request without a handler fails the test.

End-to-end tests run a real browser against the whole system: see [e2e](e2e.md).

## The whole system, without the toolchain

`docker compose -f compose.demo.yaml up --build --wait` runs the app, the API and demo data at http://localhost:8088, with the API built from GitHub. To use a local checkout: `WINT_API_CONTEXT=../Wint-API`. If a port is taken, set `WINT_DEMO_PORT` or `WINT_DEMO_MAIL_PORT`.

## Updating the API client

After the API changes its contract:

```bash
npm run api:pull       # downloads /v3/api-docs into openapi/ and regenerates src/shared/api/schema.gen.ts
```

Commit both files. The compiler then points at every call that needs to change.

## Container

```bash
docker build -t wint-frontend .
docker run -p 8081:80 -e API_URL=http://host.docker.internal:8080 wint-frontend
```
