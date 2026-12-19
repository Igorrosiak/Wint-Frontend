import { expect, test } from "@playwright/test";
import { newUser, openAs, publish, registerVerified, signIn } from "./support/users";

test("a follow and a like reach the author live, without reloading", async ({ page, browser, request }) => {
  const ana = newUser("Ana");
  const bruno = newUser("Bruno");
  await registerVerified(request, ana);
  await registerVerified(request, bruno);
  await signIn(page, ana);
  const content = `Post ao vivo de ${ana.username}`;
  await publish(page, content);
  await expect(page.getByRole("link", { name: "Notificações", exact: true })).toBeVisible();

  const brunoPage = await openAs(browser, bruno);
  await brunoPage.goto(`/profile/${ana.username}`);
  await brunoPage.getByRole("button", { name: `Seguir ${ana.name}` }).click();
  await brunoPage.getByRole("article").filter({ hasText: content }).getByRole("button", { name: "Curtir" }).click();

  // Delivered over the live event stream: Ana's page was never reloaded.
  await expect(page.getByRole("link", { name: "Notificações, 2 não lidas" })).toBeVisible();
  await page.getByRole("link", { name: /Notificações/ }).click();
  await expect(page.getByRole("main")).toContainText(new RegExp(`${bruno.name}\\s*começou a seguir você`));
  await expect(page.getByRole("main")).toContainText(new RegExp(`${bruno.name}\\s*curtiu seu post`));
});
