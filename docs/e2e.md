# End-to-end tests

Playwright drives a real browser against the whole system, built from the production images ([ADR-0004](adr/0004-end-to-end-tests-on-production-images.md)).

```bash
npm run e2e:up     # builds and starts API, web, PostgreSQL, S3Mock and Mailpit (needs ../Wint-API)
npm run e2e        # runs the journeys in e2e/*.spec.ts
npm run e2e:down   # stops everything and drops the data
```

- App: http://localhost:18080 · emails: http://localhost:18025. The development stack (5173, 8080, 8025) is untouched. If a port is taken, set `WINT_E2E_PORT` and `WINT_E2E_MAIL_PORT` for all three commands.
- The API is built from `../Wint-API`; point `WINT_API_DIR` elsewhere to test another checkout.
- After `npm run e2e`, `npx playwright show-report` opens the report; failed tests keep a trace (`npx playwright show-trace <file>`), a video and screenshots.
- `npx playwright test --ui` runs them interactively.

| Journey | What it proves |
|---|---|
| `account.spec.ts` | Sign-up, verification email and link, first post; forgotten password reset through the email |
| `social.spec.ts` | A follow and a like from another browser reach the author live (SSE through nginx) |
| `mentions.spec.ts` | A mention picked from the suggestions notifies the person live; the hashtag link lists the post |
| `resume.spec.ts` | The résumé PDF downloads; the public link `/u/{username}` is served through nginx with its Open Graph tags and opens the full profile |
| `messages.spec.ts` | Two browsers talk: a message from a profile reaches the other live over the WebSocket (through nginx), with the unread badge, "Visto" and "digitando..." |
| `moderation.spec.ts` | A reported post is removed by a moderator; a block hides each person's posts; ten reports hide a post from everyone but its author, and the moderator suspends them |
| `account-closing.spec.ts` | An account that was deactivated, or is waiting to be deleted, disappears and comes back by signing in |

Write new ones the same way: fresh users per test (`newUser`, `registerVerified`), roles and labels for locators, and wait for what the user sees.
