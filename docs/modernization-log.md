# Modernization log

In December 2026 the legacy code (tag [`legacy-baseline`](https://github.com/Igorrosiak/Wint-Frontend/tree/legacy-baseline)) was reviewed and every problem found was given an ID. This page tracks the frontend items. API items are in the [Wint-API log](https://github.com/Igorrosiak/Wint-API/blob/main/docs/modernization-log.md).

How the work was done:

1. **Move to supported tooling** without touching behavior (Create React App → Vite).
2. **Rebuild on a typed contract** generated from the API's OpenAPI spec.
3. **Restructure by feature** and lock it in with rules that fail the build.

Status: ✅ resolved · 🟡 partially resolved · ⏳ planned

| ID | Legacy issue | Status | Resolution |
|---|---|---|---|
| SEC-08 | Refresh token in `localStorage`; bearer token logged to the console | ✅ | Access token in memory only, refresh token in an `HttpOnly` cookie; `no-console` rule |
| BUG-08 | After a reload, requests went out without a token | ✅ | `SessionGate` restores the session through the cookie before rendering |
| BUG-09 | A new Axios interceptor was registered on every login | ✅ | One `authFetch` wrapper for the whole app |
| BUG-10 | Owners could never manage their own profile (no user `id` after login) | ✅ | Session carries the full account; owner controls in every section |
| BUG-11 | About 20 calls to endpoints that did not exist | ✅ | Client generated from the OpenAPI contract; a wrong call fails to compile; CI checks drift |
| BUG-14 | Services resolved HTTP errors as data | ✅ | `unwrap` throws `ApiError`; TanStack Query exposes it as `error` |
| BUG-15 | `Skill.icon` typed as a React component | ✅ | Types come from the contract; icons resolved by name |
| BUG-16 | Missing list keys, `user && user` | ✅ | Rewritten; React lint rules enforced |
| BUG-17 | Misspelled file names | ✅ | Removed with the old `services/` layer |
| ARCH-11 | Create React App deprecated; TypeScript 4.9 | ✅ | Vite 8, TypeScript 5.9 strict, React 19 |
| — | No routing fallback; `/` blank once logged in | ✅ | Home redirect and a 404 page |
| — | Brand colors hard-coded across components | ✅ | Design tokens in `@theme` |
| — | Dead code (`utils/transition` imported missing files) | ✅ | Removed; orphan modules fail the build |
| — | Accessibility: clickable icons and divs, no labels | ✅ | Real links and buttons, labelled inputs, native `<dialog>`, `aria-invalid` |
| — | No tests | ✅ | 146 tests (Vitest + Testing Library + MSW), ~92% line coverage, and 10 Playwright journeys |
| — | Feed, posts, likes and follow were frontend-only mocks over `localStorage` | ✅ | Rebuilt on real API endpoints: cursor-paginated feed with infinite scroll, optimistic likes and follows, comments, people search |
| — | Profile photo is a static image | ✅ | Photo upload (JPEG/PNG up to 5 MB, checked before sending); initials avatar when there is none |
