import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

export default defineConfig({
  plugins: [react()],
  test: {
    environment: "jsdom",
    // e2e/ holds Playwright specs, run against the real stack by `npm run e2e`.
    include: ["src/**/*.test.{ts,tsx}"],
    setupFiles: ["src/test/setup.ts"],
    css: false,
    // Above Testing Library's 5 s waits (src/test/setup.ts), so a slow wait fails with its own message,
    // not with a test timeout, when the machine is busy.
    testTimeout: 15_000,
    coverage: {
      provider: "v8",
      include: ["src/**/*.{ts,tsx}"],
      exclude: ["src/shared/api/schema.gen.ts", "src/test/**", "src/main.tsx", "**/*.d.ts"],
      thresholds: { lines: 80, functions: 75, branches: 70 },
    },
  },
});
