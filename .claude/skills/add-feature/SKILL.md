---
name: add-feature
description: Add a page, a feature folder or a data hook to the Wint front end, with its route, query keys, states and tests. Use for any new screen or any new use of an API endpoint.
---

# Add a feature

If the endpoint is not in `openapi/wint-api.json`, use the `sync-api-contract` skill first. Read a similar feature: `settings` for a form page, `network` for optimistic updates and lists, `notifications` for live data.

1. **Place it.** Extend an existing feature when it shares its data. A new one is `src/features/<name>/` with `api.ts`, plus `pages.ts` for routes and `index.ts` for what others may use. Create only the files you need: unused modules fail the build.
2. **Data, in `api.ts`.** Export a keys object like `networkKeys`. Wrap calls in `unwrap`. A mutation invalidates exactly what it changed, including other features' lists that show the same data.
   - Optimistic only when the result is predictable: undo in `onError`, and set a mutation `scope` so double clicks stay in order.
3. **Page.** Build with `shared/ui`. Handle loading, error with a way to retry, empty and full. Set the title with `shared/lib/pageTitle.ts`.
4. **Route, in `app/router.tsx`.** Load it with `lazy`. If it needs an account, put it under `RequireAuth`. Add the link to the header or to the page where people will look for it.
5. **Accessibility.** Real buttons, links and headings; a label on every field; a name on icon buttons that says what they act on ("Seguir Ana").
6. **Tests.** `renderRoute("/path", ada)` renders the real routes, signed in. Add default handlers to `src/test/server.ts` and override one with `server.use(...)` for failures. Find elements by role and label. Cover success, API failure and, for optimistic updates, the undo.
7. **Look at it** in the browser with the demo data (`demo@wint.dev` / `wint-demo-2026`), at desktop width and at 360 px, with the console open. Say so if you could not.

Finish with `npm run verify`. Describe the feature in `docs/architecture.md` if it brings a new idea, not just a new page.
