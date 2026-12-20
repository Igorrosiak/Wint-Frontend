import { expect, test } from "@playwright/test";
import { makeModerator, newUser, openAs, publish, registerVerified, signIn } from "./support/users";

test("a reported post is removed by a moderator", async ({ page, browser, request }) => {
  const ana = newUser("Ana");
  const bruno = newUser("Bruno");
  const moderator = newUser("Moderadora");
  for (const user of [ana, bruno, moderator]) await registerVerified(request, user);
  makeModerator(moderator);
  await signIn(page, ana);
  const content = `Compre seguidores com desconto ${ana.username}`;
  await publish(page, content);

  const brunoPage = await openAs(browser, bruno);
  await brunoPage.goto(`/profile/${ana.username}`);
  await brunoPage.getByRole("article").filter({ hasText: content }).getByRole("button", { name: "Denunciar post" }).click();
  await brunoPage.getByLabel("Spam ou golpe").check();
  await brunoPage.getByRole("dialog").getByRole("button", { name: "Denunciar" }).click();
  await expect(brunoPage.getByText(/Denúncia enviada/)).toBeVisible();

  const moderatorPage = await openAs(browser, moderator);
  await moderatorPage.getByRole("link", { name: "Moderação" }).click();
  const report = moderatorPage.getByRole("article", { name: "Denúncia de post" }).filter({ hasText: content });
  await report.getByRole("button", { name: "Remover post" }).click();
  await expect(moderatorPage.getByText("Conteúdo removido")).toBeVisible();

  await expect(async () => {
    await page.reload();
    await expect(page.getByText(content)).toBeHidden();
  }).toPass();
});

test("a block hides each person's posts from the other", async ({ page, browser, request }) => {
  const ana = newUser("Ana");
  const bruno = newUser("Bruno");
  await registerVerified(request, ana);
  await registerVerified(request, bruno);
  await signIn(page, ana);
  const content = `Post que o Bruno não vai ver ${ana.username}`;
  await publish(page, content);

  // Bruno's "Seguindo" feed holds only Ana and himself, whatever other tests publish meanwhile.
  const brunoPage = await openAs(browser, bruno);
  const own = `Post do próprio Bruno ${bruno.username}`;
  await publish(brunoPage, own);
  await brunoPage.goto(`/profile/${ana.username}`);
  await brunoPage.getByRole("button", { name: `Seguir ${ana.name}` }).click();
  await brunoPage.goto("/feed");
  await expect(brunoPage.getByText(content)).toBeVisible();
  await brunoPage.goto(`/profile/${ana.username}`);
  brunoPage.once("dialog", (dialog) => void dialog.accept());
  await brunoPage.getByRole("button", { name: "Bloquear" }).click();
  await expect(brunoPage.getByText(`Você bloqueou @${ana.username}`)).toBeVisible();

  await brunoPage.goto("/feed");
  await expect(brunoPage.getByText(own)).toBeVisible();
  await expect(brunoPage.getByText(content)).toBeHidden();
});
