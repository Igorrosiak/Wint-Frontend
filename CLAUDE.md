# Wint Frontend

Web app of a social network for tech professionals: React 19, strict TypeScript, Vite, TanStack Query, Tailwind CSS. The API is a separate repository, Wint-API, usually checked out next to this one.

## Commands

```bash
npm run verify                              # typecheck, lint, dependency rules, coverage, build
npx vitest run src/features/feed            # tests of one feature
npm run dev                                 # http://localhost:5173, needs the API on :8080
npm run e2e:up && npm run e2e               # real browser, whole system in Docker; then npm run e2e:down
```

A change is done when `npm run verify` passes. If it touches a journey in `e2e/`, run that too.

## Where things go

- `app → features → shared`, never backwards. A feature exposes components and hooks in `index.ts` and routes in `pages.ts`; nothing else in it may be imported from outside. Read `docs/architecture.md` before changing the session, live updates or caching.
- Only `shared/api` and each feature's `api.ts` call the HTTP client. Components use hooks.
- Types come from the contract: `shared/api/types.ts` names what `schema.gen.ts` generates. Never edit `schema.gen.ts` or `openapi/wint-api.json` by hand, and never write an API type yourself.

## Conventions the build does not check

- The interface is in Portuguese. Code, comments and docs are in English.
- Import Zod from `shared/lib/zod`, never from `zod`: the content security policy forbids what Zod does by default.
- Form limits equal the API's. Show the API's field errors with `applyServerErrors`.
- Every mutation shows its failure, in the form or with `toastStore.error`.
- Growing lists use `useInfiniteQuery` with `cursorPaging` and `pageQuery`.
- User text is rendered as React nodes (`RichText`), and user images go through `safeImageSrc`. No `dangerouslySetInnerHTML`.
- The access token stays in memory: nothing about the session goes to `localStorage`.
- Every page must work on a 360 px wide screen and with the keyboard alone.
- Pages are built from `shared/ui/Page` (`Band`, `Columns`, `Sheet`) and buttons from `buttonClass`: no page sets its own width, colours or radius.

## Limits

- Do not disable a rule inline. If a rule is wrong, change its configuration in its own commit and explain why.
- TypeScript stays on 5.9 for now: see `docs/adr/0003-typescript-5-9.md`.
- If the API lacks something, change it in Wint-API on a branch with the **same name** as this one. CI here tests against that branch if it exists, else `main`. The API merges first.

`main` takes changes only through a pull request with green CI. Commits follow `type(scope): summary`.
