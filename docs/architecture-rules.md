# Architecture rules

All rules run in `npm run verify`, locally and in CI, and fail the build. To change a rule, change its configuration in a reviewed PR; don't disable it inline.

| # | Rule | Why | Enforced by |
|---|---|---|---|
| F1 | **No god files**: ≤ 250 lines per file, ≤ 80 lines per function, complexity ≤ 10, nesting ≤ 3, ≤ 4 parameters | Small components are easier to review, test and reuse | ESLint (`eslint.config.js`) |
| F2 | Only `shared/api` and each feature's `api.ts` import the HTTP client | Components stay declarative; caching and errors are handled in one place | dependency-cruiser `F2-no-direct-http` |
| F3 | `app → features → shared`, never backwards; features talk to each other only through `index.ts` / `pages.ts` | Features can change internally without breaking others | dependency-cruiser `F3-*` |
| F4 | Strict TypeScript (`strict`, `noUncheckedIndexedAccess`, `verbatimModuleSyntax`), no `any`, no `console` | The compiler catches what reviewers miss | `tsc` + ESLint |
| F5 | No circular dependencies, no orphan modules | Dead code and cycles are where bugs hide | dependency-cruiser |
| F6 | Hooks rules and Fast Refresh boundaries | Correct React behavior | `eslint-plugin-react-hooks`, `react-refresh` |
| F7 | Coverage ≥ 80% lines, 75% functions, 70% branches | Safety net for refactoring; currently ~92% lines | Vitest thresholds |
| F8 | Generated API types match the committed OpenAPI spec | The contract is the source of truth | CI drift check |

```bash
npm run typecheck      # F4
npm run lint           # F1, F4, F6
npm run lint:deps      # F2, F3, F5
npm run test:coverage  # F7
npm run verify         # everything + production build
```
