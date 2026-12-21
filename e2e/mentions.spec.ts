import { randomUUID } from "node:crypto";
import { expect, test } from "@playwright/test";
import { newUser, openAs, registerVerified, signIn } from "./support/users";

test("a mention picked from the suggestions notifies live, and the tag lists the post", async ({ page, browser, request }) => {
  const ana = newUser("Ana");
  const bruno = newUser("Bruno");
  await registerVerified(request, ana);
  await registerVerified(request, bruno);
  await signIn(page, ana);
  await expect(page.getByRole("link", { name: "Notificações", exact: true })).toBeVisible();
  const tag = `e2e${randomUUID().slice(0, 8)}`;

  const brunoPage = await openAs(browser, bruno);
  await brunoPage.goto("/feed");
  const editor = brunoPage.getByLabel("Escreva um post");
  await editor.pressSequentially(`Pareando com @${ana.username}`);
  await brunoPage.getByRole("option", { name: new RegExp(ana.name) }).click();
  await editor.pressSequentially(`hoje #${tag.toUpperCase()}`);
  await expect(editor).toHaveValue(`Pareando com @${ana.username} hoje #${tag.toUpperCase()}`);
  await brunoPage.getByRole("button", { name: "Publicar" }).click();
  const post = brunoPage.getByRole("article").filter({ hasText: "Pareando com" });
  await expect(post.getByRole("link", { name: `@${ana.username}` })).toHaveAttribute("href", `/profile/${ana.username}`);

  await post.getByRole("link", { name: `#${tag.toUpperCase()}` }).click();
  await expect(brunoPage.getByRole("heading", { name: `#${tag}` })).toBeVisible();
  await expect(brunoPage.getByRole("article").filter({ hasText: "Pareando com" })).toBeVisible();

  // Delivered over the live event stream: Ana's page was never reloaded.
  await expect(page.getByRole("link", { name: "Notificações, 1 não lida" })).toBeVisible();
  await page.getByRole("link", { name: /Notificações/ }).click();
  await expect(page.getByRole("main")).toContainText(new RegExp(`${bruno.name}\\s*mencionou você em um post`));
});
