/**
 * Dependency rules for the frontend. Each rule maps to docs/architecture-rules.md.
 * Run with `npm run lint:deps`.
 */
module.exports = {
  forbidden: [
    {
      name: "F2-no-direct-http",
      comment: "Only shared/api and each feature's api.ts talk to the API client. Components use hooks.",
      severity: "error",
      from: { path: "^src/", pathNot: ["^src/shared/api/", "^src/features/[^/]+/api\\.ts$", "\\.test\\.tsx?$", "^src/test/"] },
      to: { path: "^src/shared/api/client\\.ts$" },
    },
    {
      name: "F3-shared-is-a-leaf",
      comment: "shared/ must not depend on features or the app shell.",
      severity: "error",
      from: { path: "^src/shared/" },
      to: { path: "^src/(features|app)/" },
    },
    {
      name: "F3-features-do-not-import-the-app",
      severity: "error",
      from: { path: "^src/features/" },
      to: { path: "^src/app/" },
    },
    {
      name: "F3-features-use-public-entry-points",
      comment: "A feature may use another feature only through its index.ts or pages.ts.",
      severity: "error",
      from: { path: "^src/features/([^/]+)/" },
      to: {
        path: "^src/features/([^/]+)/",
        pathNot: ["^src/features/$1/", "^src/features/[^/]+/(index|pages)\\.ts$"],
      },
    },
    {
      name: "F3-app-uses-public-entry-points",
      severity: "error",
      from: { path: "^src/app/" },
      to: { path: "^src/features/", pathNot: "^src/features/[^/]+/(index|pages)\\.ts$" },
    },
    { name: "no-circular", severity: "error", from: {}, to: { circular: true } },
    {
      name: "no-orphans",
      comment: "Unused modules are dead code.",
      severity: "error",
      from: {
        orphan: true,
        pathNot: ["\\.d\\.ts$", "(^|/)\\.[^/]+\\.(c?js|ts)$", "\\.config\\.(js|ts)$", "^src/test/", "\\.test\\.tsx?$"],
      },
      to: {},
    },
  ],
  options: {
    doNotFollow: { path: "node_modules" },
    exclude: { path: "^src/shared/api/schema\\.gen\\.ts$" },
    tsPreCompilationDeps: true,
    tsConfig: { fileName: "tsconfig.json" },
  },
};
