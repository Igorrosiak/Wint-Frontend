import { expect, test, type APIRequestContext } from "@playwright/test";
import { makeModerator, newUser, openAs, PASSWORD, publish, registerVerified, signIn, type User } from "./support/users";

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
  const post = brunoPage.getByRole("article").filter({ hasText: content });
  await post.getByRole("button", { name: "Mais opções do post" }).click();
  await post.getByRole("button", { name: "Denunciar post" }).click();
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
  await brunoPage.getByRole("button", { name: "Mais opções do perfil" }).click();
  await brunoPage.getByRole("button", { name: "Bloquear" }).click();
  await expect(brunoPage.getByText(`Você bloqueou @${ana.username}`)).toBeVisible();

  await brunoPage.goto("/feed");
  await expect(brunoPage.getByText(own)).toBeVisible();
  await expect(brunoPage.getByText(content)).toBeHidden();
});

/** Reports through the API: how many there are matters here, not how they are filed. */
async function reportAs(request: APIRequestContext, user: User, postId: string): Promise<void> {
  const login = await request.post("/api/v1/auth/login", { data: { email: user.email, password: PASSWORD } });
  const { accessToken } = await login.json() as { accessToken: string };
  const response = await request.post(`/api/v1/posts/${postId}/report`, {
    data: { reason: "SPAM" }, headers: { Authorization: `Bearer ${accessToken}` },
  });
  expect(response.status()).toBe(202);
}

test("ten reports hide a post, and its author can be suspended", async ({ page, browser, request }) => {
  const ana = newUser("Ana");
  const moderator = newUser("Moderadora");
  // As many as the API's wint.moderation.auto-hide-after.
  const reporters = Array.from({ length: 10 }, () => newUser("Denunciante"));
  await Promise.all([ana, moderator, ...reporters].map((user) => registerVerified(request, user)));
  makeModerator(moderator);
  await signIn(page, ana);
  const content = `Ganhe dinheiro sem sair de casa ${ana.username}`;
  await publish(page, content);
  const card = page.getByRole("article").filter({ hasText: content });
  const postId = (await card.locator("time").locator("..").getAttribute("href"))?.split("/").pop() ?? "";

  await Promise.all(reporters.map((reporter) => reportAs(request, reporter, postId)));

  await page.reload();
  await expect(card.getByText(/Em análise pela moderação/)).toBeVisible();
  const moderatorPage = await openAs(browser, moderator);
  await moderatorPage.goto(`/profile/${ana.username}`);
  await expect(moderatorPage.getByRole("heading", { name: ana.name })).toBeVisible();
  await expect(moderatorPage.getByText(content)).toBeHidden();

  await moderatorPage.getByRole("link", { name: "Moderação" }).click();
  const report = moderatorPage.getByRole("article", { name: "Denúncia de post" }).filter({ hasText: content }).first();
  await expect(report.getByText(/Oculto automaticamente/)).toBeVisible();
  await report.getByRole("button", { name: "Suspender conta" }).click();
  await moderatorPage.getByRole("dialog").getByRole("button", { name: "Suspender" }).click();
  await expect(moderatorPage.getByText("Conta suspensa", { exact: true })).toBeVisible();

  const anaAgain = await (await browser.newContext({ baseURL: new URL(page.url()).origin })).newPage();
  await anaAgain.goto("/login");
  await anaAgain.getByLabel("Email").fill(ana.email);
  await anaAgain.getByLabel("Senha").fill(PASSWORD);
  await anaAgain.getByRole("button", { name: "Entrar" }).click();
  await expect(anaAgain.getByText(/Sua conta está suspensa até/)).toBeVisible();
});
