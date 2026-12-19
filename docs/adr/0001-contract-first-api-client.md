# ADR-0001: Generate the API client from the OpenAPI contract

- Status: accepted
- Date: 2026-12-18

## Context

The legacy frontend hand-wrote one Axios function per endpoint and its own copies of the API types. They drifted: about 20 calls targeted endpoints that never existed, and types disagreed with the payloads (`Skill.icon` as a React component).

## Decision

- The API's OpenAPI document is committed to `openapi/wint-api.json`.
- `openapi-typescript` generates `src/shared/api/schema.gen.ts`, and `openapi-fetch` uses it for type-checked paths, parameters and bodies.
- `shared/api/types.ts` gives the generated schemas domain names (`Skill`, `Work`...) and marks the fields that can be null, since the contract does not publish nullability yet.
- CI regenerates the types and fails on any difference.

## Consequences

- A contract change on the API shows up as compile errors at every affected call.
- Generating the client exposed two real defects in the published contract, both fixed in the API with a contract test.
- Updating the contract is an explicit, reviewable commit (`npm run api:pull`).
- Follow-up (done): the API publishes nullability from JSpecify annotations, and the manual overrides are gone.
