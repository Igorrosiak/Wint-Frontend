# ADR-0003: Stay on TypeScript 5.9 for now

- Status: accepted
- Date: 2026-12-18

## Context

TypeScript 7 (the native compiler) is available, but at the time of the migration `typescript-eslint` supports `< 6.1` and `openapi-typescript` expects `^5`.

## Decision

Use TypeScript 5.9 with the strictest practical settings (`strict`, `noUncheckedIndexedAccess`, `verbatimModuleSyntax`, `noUnused*`).

## Consequences

- Every tool in the chain is on a supported combination.
- Revisit when `typescript-eslint` and `openapi-typescript` support TypeScript 7. Dependabot will raise the PR, and the strict settings already in place make the move low-risk.
