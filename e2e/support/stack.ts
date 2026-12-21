/** Where e2e/compose.yaml publishes the stack. The same variables move both, when a port is taken. */
export const BASE_URL = process.env.E2E_BASE_URL ?? `http://localhost:${process.env.WINT_E2E_PORT ?? "18080"}`;
export const MAILPIT_URL = process.env.E2E_MAILPIT_URL ?? `http://localhost:${process.env.WINT_E2E_MAIL_PORT ?? "18025"}`;
