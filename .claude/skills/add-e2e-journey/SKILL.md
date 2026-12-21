---
name: add-e2e-journey
description: Write or fix a Playwright journey that runs the whole Wint system in Docker. Use for new end-to-end tests, a failing e2e job in CI, or a flaky journey.
---

# End-to-end journeys

**Is it worth one?** Journeys are slow. Write one when the value is in the parts working together: live updates through nginx, email links, two people interacting. Anything one page can prove belongs in a Vitest test.

## Write

1. Start from the nearest spec in `e2e/`. `social.spec.ts` has two people and live updates.
2. Create people with `newUser` and `registerVerified`, and a second browser with `openAs`. Tests run in parallel against one database, so never use shared accounts or assert on global counts.
3. Locate by role and label, in Portuguese, as the user sees them.
4. Wait for what appears on the screen. No `waitForTimeout`, and no longer timeouts to hide a race.
5. When testing live delivery, do not reload the page: reloading would hide a broken stream.

## Run

```bash
npm run e2e:up        # builds the API from ../Wint-API, or from WINT_API_DIR
npx playwright test e2e/social.spec.ts
npm run e2e:down      # also deletes the data
```

Ports 18080 or 18025 taken? Set `WINT_E2E_PORT` and `WINT_E2E_MAIL_PORT` for all commands. Do not stop containers you did not start.

## When one fails

1. Open the trace (`npx playwright show-trace <file>`; in CI, the `playwright-report` artifact) and the logs: `docker compose -f e2e/compose.yaml logs api web`.
2. In CI, check which API was tested: the step "Start the system" names the branch.
3. Many timeouts together usually mean an overloaded machine. Run the spec alone before changing it.
4. One that fails only sometimes may be a real race: this suite already found one in the notification count. Repeat it with `--repeat-each=10`, and fix the product before touching the test.

Add new journeys to the table in `docs/e2e.md`.
