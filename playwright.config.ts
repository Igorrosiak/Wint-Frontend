import { defineConfig, devices } from "@playwright/test";

/** End-to-end tests against the real system started by e2e/compose.yaml (see docs/e2e.md). */
export default defineConfig({
  testDir: "e2e",
  globalSetup: "./e2e/support/waitForStack.ts",
  timeout: 30_000,
  expect: { timeout: 10_000 },
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [["github"], ["html", { open: "never" }]] : [["list"], ["html", { open: "never" }]],
  use: {
    baseURL: process.env.E2E_BASE_URL ?? "http://localhost:18080",
    locale: "pt-BR",
    trace: "retain-on-failure",
    video: "retain-on-failure",
    screenshot: "only-on-failure",
  },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
});
