import { execFileSync } from "node:child_process";
import { randomUUID } from "node:crypto";
import { fileURLToPath } from "node:url";
import { expect, type APIRequestContext, type Browser, type Page } from "@playwright/test";
import { latestEmail, linkIn } from "./mailbox";

export const PASSWORD = "senha-e2e-123";

export type User = { name: string; username: string; email: string };

/** A fresh, fictional person for one test: tests never share data, so they can run in parallel. */
export function newUser(firstName: string): User {
  const username = `${firstName.toLowerCase()}_${randomUUID().slice(0, 8)}`;
  return { name: `${firstName} Teste`, username, email: `${username}@e2e.wint.dev` };
}

/** Registers through the API and opens the verification link: the setup, not the subject, of most tests. */
export async function registerVerified(request: APIRequestContext, user: User): Promise<void> {
  const response = await request.post("/api/v1/users", { data: { ...user, password: PASSWORD } });
  expect(response.status()).toBe(201);
  const token = new URLSearchParams(linkIn(await latestEmail(user.email)).split("#")[1]).get("token");
  const verified = await request.post("/api/v1/auth/email-verification/confirm", { data: { token } });
  expect(verified.status()).toBe(204);
}

export async function signIn(page: Page, user: User): Promise<void> {
  await page.goto("/login");
  await page.getByLabel("Email").fill(user.email);
  await page.getByLabel("Senha").fill(PASSWORD);
  await page.getByRole("button", { name: "Entrar" }).click();
  await expect(page).toHaveURL(new RegExp(`/profile/${user.username}$`));
}

/** Moderators are made in the database, never through the API: the test does the same. */
export function makeModerator(user: User): void {
  const compose = fileURLToPath(new URL("../compose.yaml", import.meta.url));
  execFileSync("docker", ["compose", "-f", compose, "exec", "-T", "postgres", "psql", "-U", "postgres", "-d", "wint",
    "-c", `update users set role = 'ADMIN' where username = '${user.username}'`]);
}

const BASE_URL = process.env.E2E_BASE_URL ?? "http://localhost:18080";

/** A separate browser session for a second person in the same test. */
export async function openAs(browser: Browser, user: User): Promise<Page> {
  const context = await browser.newContext({ baseURL: BASE_URL, locale: "pt-BR" });
  const page = await context.newPage();
  await signIn(page, user);
  return page;
}

export async function publish(page: Page, content: string): Promise<void> {
  await page.goto("/feed");
  await page.getByLabel("Escreva um post").fill(content);
  await page.getByRole("button", { name: "Publicar" }).click();
  // The published post, not the text still in the editor: leaving earlier would cancel the request.
  await expect(page.getByRole("article").filter({ hasText: content })).toBeVisible();
}
