import { expect, test } from "@playwright/test";
import { newUser, openAs, registerVerified, signIn } from "./support/users";

test("two people talk live: message, typing, unread badge and seen", async ({ page, browser, request }) => {
  const ana = newUser("Ana");
  const bruno = newUser("Bruno");
  await registerVerified(request, ana);
  await registerVerified(request, bruno);
  await signIn(page, ana);
  await expect(page.getByRole("link", { name: "Mensagens", exact: true })).toBeVisible();

  const brunoPage = await openAs(browser, bruno);
  await brunoPage.goto(`/profile/${ana.username}`);
  await brunoPage.getByRole("link", { name: "Mensagem", exact: true }).click();
  const composer = brunoPage.getByLabel("Mensagem", { exact: true });
  await composer.fill("Oi Ana, tudo bem?");
  await composer.press("Enter");
  await expect(brunoPage).toHaveURL(/\/messages\/[0-9a-f-]{36}$/);
  await expect(brunoPage.getByRole("list", { name: "Mensagens" })).toContainText("Oi Ana, tudo bem?");

  // Over the socket: Ana's page was never reloaded.
  await expect(page.getByRole("link", { name: "Mensagens, 1 conversa não lida" })).toBeVisible();
  await page.getByRole("link", { name: /Mensagens/ }).click();
  await page.getByRole("link", { name: new RegExp(bruno.name) }).click();
  await expect(page.getByRole("list", { name: "Mensagens" })).toContainText("Oi Ana, tudo bem?");
  await expect(brunoPage.getByText("Visto")).toBeVisible();
  await expect(page.getByRole("link", { name: "Mensagens", exact: true })).toBeVisible();

  const reply = page.getByLabel("Mensagem", { exact: true });
  await reply.pressSequentially("Tudo ótimo");
  await expect(brunoPage.getByText(`${ana.name} está digitando...`)).toBeVisible();
  await reply.press("Enter");
  await expect(brunoPage.getByRole("list", { name: "Mensagens" })).toContainText("Tudo ótimo");
  await expect(brunoPage.getByText(`${ana.name} está digitando...`)).toBeHidden();
});
