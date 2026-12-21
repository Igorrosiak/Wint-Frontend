# Architecture

Single-page app: React 19, TypeScript 5.9 (strict), Vite 8, React Router 8, TanStack Query 5, React Hook Form + Zod, Tailwind CSS 4. Tested with Vitest, Testing Library and MSW.

## Structure

```
src/
├── app/                 shell: providers, route table, layout, header, 404
├── features/
│   ├── auth/            sign in/up pages, session gate, logout
│   ├── feed/            feed and post pages, composer, post cards, comments, likes
│   ├── network/         follow button, follower lists, "who to follow"
│   ├── messages/        direct messages: inbox, conversation, header link with unread badge
│   ├── notifications/   bell with unread badge, inbox page, live notification handling
│   ├── search/          people search in the header
│   ├── profile/         profile page and its sections, photo upload, forms, data hooks
│   └── blog/            article page
├── shared/
│   ├── api/             generated contract types, HTTP client, session store, errors, live events, message socket
│   ├── lib/             formatting, linkify, infinite scroll, debounce, form helpers
│   └── ui/              design-system primitives (Button, TextField, Modal, Section...)
└── test/                MSW server, fixtures, render helper
```

Dependencies point one way: `app → features → shared`. A feature exposes itself through `index.ts` (hooks and components other code may use) and `pages.ts` (route components, loaded lazily). Both are enforced by dependency-cruiser; see [rules](architecture-rules.md).

## API contract

```mermaid
flowchart LR
    API[Wint-API] -->|/v3/api-docs| SPEC[openapi/wint-api.json]
    SPEC -->|openapi-typescript| GEN[shared/api/schema.gen.ts]
    GEN --> CLIENT[openapi-fetch client]
    CLIENT --> HOOKS[feature api.ts hooks]
```

The OpenAPI spec is committed, and the TypeScript types are generated from it. Calling an endpoint that doesn't exist, or sending the wrong body, is a compile error. The legacy app called about 20 endpoints that never existed (BUG-11). CI regenerates the types and fails if they drift from the committed spec.

Generating the client already surfaced two contract defects in the API, both fixed there: the authenticated user's id was published as a query parameter, and response fields were published as optional. The API now also publishes which fields can be `null`, so the generated types need no hand-written overrides.

## Data flow

- **Server state** lives in TanStack Query. Keys: `["profile", username]`, `["users", userId, section]`, `["posts", ...]` and `["network", ...]`. Mutations invalidate exactly what they change.
- **Lists that grow** (feed, a profile's posts, comments, followers) use `useInfiniteQuery` over the API's cursor pages. A sentinel observed with `IntersectionObserver` loads the next page 600 px before the reader reaches the end; a "Carregar mais" button remains for keyboard users.
- **New posts never push the page.** "Seguindo" counts posts announced by live events ("Mostrar 3 novos posts"); "Explorar", which would be too much to push to everyone, checks for a newer first post every minute. The reader decides when to jump.
- **Live events** come from one Server-Sent Events stream per signed-in tab (`shared/api/live.ts`), read with `fetch` so the access token goes in a header, through the same refresh-on-401 as every request. It reconnects with exponential backoff and jitter; on each (re)connection a `ready` event lets features catch up on what they missed. Features subscribe with `useLiveEvent`: the bell updates the badge, the inbox and the tab title, and announces new notifications with a toast. A live count always wins over a fetch still in flight, which would carry an older number.
- **Optimistic updates** where the answer is predictable: like and follow change on click, then take the server's numbers, and roll back with a toast if the request fails. Requests for the same post or person run one at a time (mutation `scope`), so fast double clicks cannot arrive out of order. A new post is placed at the top of the cached lists instead of refetching them.
- **Each feature's `api.ts`** is the only code that calls the HTTP client (rule F2). Components consume hooks.
- **Errors** come back as RFC 9457 Problem Details and become `ApiError`. Field errors are mapped straight onto the form fields (`applyServerErrors`).
- **Client errors are not retried** (4xx); network and 5xx are retried twice.

## Session

```mermaid
sequenceDiagram
    participant App as SessionGate
    participant S as sessionStore
    participant API
    App->>S: refresh() on start
    S->>API: POST /auth/refresh (HttpOnly cookie)
    API-->>S: accessToken + user
    Note over S: token kept in memory only
    App->>App: render routes
    Note over S,API: on 401: one shared refresh, then retry
```

- The access token lives **only in memory**, and the refresh token only in an `HttpOnly` cookie, so neither is readable through `localStorage` or by injected scripts. The legacy app stored the refresh token in `localStorage` and logged the bearer token to the console.
- A reload restores the session through the cookie, which also fixes the legacy bug where requests after a reload went out without a token.
- Refresh and logout, the two requests authenticated by the cookie, echo the API's `XSRF-TOKEN` cookie in the `X-XSRF-TOKEN` header (double-submit CSRF protection).
- Concurrent 401s share **one** refresh request (`refreshInFlight`). The API rotates refresh tokens and treats reuse as theft, so parallel refreshes would sign the user out. Tabs share the cookie, so they take turns with a Web Lock.
- Only a refusal (401 or 403) ends the session. When the API is unreachable, the user stays signed in and the next request tries again.
- Pages that need an account sit under `RequireAuth`, which sends visitors to sign in and then back to where they were going.
- The session is a tiny external store read with `useSyncExternalStore`, which keeps it readable outside React (the HTTP client) without a context re-render cascade.
- Every API call sends `Accept-Language: pt-BR`: the UI is in Portuguese, so the API's error messages and the emails it sends follow the UI rather than the browser's language.

### Links sent by email

Password reset (`/reset-password`) and email verification (`/verify-email`) links carry a single-use token in the URL **fragment** (`#token=...`), which browsers never send to a server or in a `Referer` header. `useLinkToken` reads it once and removes it from the address bar. The verification request is sent once even when StrictMode replays effects, since a token works only once. A reset ends every session, so the app signs out. Until the address is confirmed, a banner offers a new link and the composer is replaced by a hint, since the API refuses posts and comments from unverified accounts.

## Performance

Each page is its own chunk (`React.lazy`). Form libraries (Zod, React Hook Form) load only with the pages that use them. The initial bundle is about 130 kB gzip.

The query cache belongs to one reader: it is emptied when someone else signs in or out (`app/queryClient.ts`), since most responses depend on who asks.

## Delivery

The Docker image builds the app and serves it with nginx: SPA fallback, immutable caching for hashed assets, security headers, and a same-origin `/api` reverse proxy configured by `API_URL`.

## Profile completeness

The owner of a profile sees how complete it is and what is missing, each item linked to its section; a compact card beside the feed suggests the next step. Both disappear at 100%. The score is computed in the browser (`profileCompleteness`, a pure function) from the same queries the profile sections use, so it costs no extra request on the profile page and updates as soon as a section changes. It needs no API: the rule is presentation, not a business invariant. If another client ever needs the same score, it moves to an API endpoint.

## Moderation

Signed-in users can report posts, comments and profiles (`ReportButton`, a dialog with a reason) and block people from their profile; `/settings/blocked`, reached from the account settings, lists whom they blocked. A block changes almost every list (feeds, comments, suggestions, follow counts), so the app refetches everything cached afterwards instead of patching each list. Users with the `ADMIN` role see "Moderação" in the header and the queue at `/admin/reports`, where one verdict (keep, remove, or suspend the owner) resolves every report on the same item; `/admin/suspensions` lists the suspended accounts and lifts suspensions. The API enforces the role; the page only avoids a pointless request.

Content hidden after several reports carries `underReview`, which the API sets only for its author: the card then says that nobody else can see it.

## Account settings

`/settings/account` lets people deactivate their account or delete it, with 14 days to change their mind (`CloseAccountDialog`). Both spell out the consequences and ask for the password; deletion also asks to acknowledge that there is no way back after that. Afterwards the app goes to the sign-in page with a notice (for a deletion, its date), then drops the session and the query cache. Someone suspended learns it, with the end date, when signing in (`account.suspended` in `errorMessage`). The rules live in the API's ADR-0016.

## Mentions and hashtags

`RichText` renders `@username` as a link to the profile and `#tag` as a link to `/tags/{tag}`, next to the http(s) links it already made clickable, always as React nodes, never as HTML. `shared/lib/tokens.ts` finds them with the same rules as the API's `PostText` (see the API's ADR-0012): if the two disagreed, a highlighted mention would notify nobody, or a tag link would open an empty page. Both sides have tests for the edge cases (emails, URL fragments, accents, the 10-tag limit).

The post and comment editors suggest people while an `@` name is being typed (`MentionTextarea`, from the user search): arrows move through the list, Enter or Tab completes the username, Esc closes it. It stays a textbox for assistive technology, with the list tied to it through `aria-activedescendant`. The feed sidebar shows the week's trending tags. Publishing or editing a post marks the tag pages and the trending list stale, instead of guessing where the post belongs.

## GitHub on the profile

When a profile links a GitHub account, the profile shows its most starred repositories, its main languages and its counts (`GitHubSection`), read from the API, which caches GitHub's answers (see the API's ADR-0013). Visitors see the section only once there is data, so the page does not jump while it loads. The owner also sees it load or fail, and is told when GitHub does not know the linked account. `ApiError.code` carries the API's error code (`github.not-linked`, `github.missing`) for cases like this.

## Résumé and public link

Every profile offers its résumé as a PDF, and its owner can copy a public link, `/u/{username}`. Both are served by the API (see its ADR-0014). The public link is plain HTML with Open Graph tags, because link previews run no JavaScript and would see an empty SPA shell. nginx (and Vite's proxy in development) sends `/u/` to the API, so the link stays on the app's domain. The front end only links to them.

## Direct messages

`/messages` lists conversations next to the open one (one at a time on small screens); "Mensagem" on a profile opens `/messages/new/{username}`, which jumps to the existing conversation when there is one. Messages are sent over REST; `shared/api/socket.ts` keeps one WebSocket per signed-in tab for what is pushed: new messages, "digitando..." and read receipts ("Visto"). The browser cannot put the token in a header and a token in the URL would reach logs, so the socket's first frame carries it. When the server closes it for an expired token (code 4401), the client refreshes the session and reconnects, with the same backoff as the live stream; on each `ready` the message cache is refetched. Typing frames go out at most once every 2 s. Vite (`ws: true`) and nginx (`location = /api/v1/ws`, upgrade headers) proxy the socket, so it stays on the app's origin, the only one the API accepts.
