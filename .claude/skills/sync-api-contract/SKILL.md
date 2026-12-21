---
name: sync-api-contract
description: Bring a changed Wint API contract into the front end - regenerate the client types and fix every use. Use after an endpoint, request or response changes in Wint-API, or when CI reports that the generated types drifted.
---

# Sync the API contract

1. **Run the right API.** It must be the branch you want, on port 8080. In Wint-API: `git branch --show-current`, then `./mvnw spring-boot:run -Dspring-boot.run.profiles=local`. If something already answers on 8080, check that it is that branch before trusting it.
2. **Pull:** `npm run api:pull`. It rewrites `openapi/wint-api.json` and `src/shared/api/schema.gen.ts`.
3. **Read the diff** of `openapi/wint-api.json`. It should contain only the change you expect. Anything else means the API was on another branch: stop and find out.
4. **Let the compiler guide you:** `npm run typecheck`. Fix each use. Do not silence one with a cast or `!`; if the type is wrong, the API publishes it wrong (often a missing `@Nullable`), so fix it there and pull again.
5. **Look for what the compiler cannot see:**
   - new limits or required fields: the Zod schemas in the forms;
   - new error codes: messages that depend on `ApiError.code`;
   - new enum values: labels, icons and `switch` defaults;
   - live events and socket frames, which `types.ts` describes partly by hand.
6. **Name new types** in `shared/api/types.ts`, and update `src/test/fixtures.ts` and the handlers in `src/test/server.ts`.
7. Run `npm run verify`. Commit the spec, the generated file and the fixes together.

If CI fails at "API types match the committed OpenAPI contract", only the generated file is stale: `npm run api:generate` and commit.
