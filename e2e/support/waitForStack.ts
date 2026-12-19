const BASE_URL = process.env.E2E_BASE_URL ?? "http://localhost:18080";
const DEADLINE_MS = 120_000;

/** The API takes a while to migrate and start: wait until the web app can reach it. */
export default async function waitForStack() {
  const started = Date.now();
  while (Date.now() - started < DEADLINE_MS) {
    try {
      const response = await fetch(`${BASE_URL}/api/v1/posts?limit=1`);
      if (response.ok) return;
    } catch {
      // Not listening yet.
    }
    await new Promise((resolve) => setTimeout(resolve, 2_000));
  }
  throw new Error(`The stack at ${BASE_URL} did not come up. Did you run "npm run e2e:up"?`);
}
