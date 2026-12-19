import { expect, test } from "@playwright/test";
import { latestEmail, linkIn } from "./support/mailbox";
import { newUser, PASSWORD, registerVerified } from "./support/users";

test("a new member signs up, confirms the email and publishes a first post", async ({ page }) => {
  const ana = newUser("Ana");
  await page.goto("/signup");
  await page.getByLabel("Nome").fill(ana.name);
  await page.getByLabel("Username").fill(ana.username);
  await page.getByLabel("Email").fill(ana.email);
  await page.getByLabel("Senha").fill(PASSWORD);
  await page.getByRole("button", { name: "Criar conta" }).click();

  await expect(page.getByRole("heading", { level: 1, name: ana.name })).toBeVisible();
  await expect(page.getByRole("region", { name: "Confirmação de e-mail" })).toContainText(ana.email);
  await page.goto("/feed");
  await expect(page.getByText("Confirme seu e-mail para publicar.")).toBeVisible();

  const email = await latestEmail(ana.email, /Confirme seu e-mail/);
  await page.goto(linkIn(email));
  await expect(page.getByText("E-mail confirmado!")).toBeVisible();
  await page.getByRole("link", { name: "Ir para o feed" }).click();

  await expect(page.getByRole("region", { name: "Confirmação de e-mail" })).toBeHidden();
  const content = `Primeiro post da ${ana.username}`;
  await page.getByLabel("Escreva um post").fill(content);
  await page.getByRole("button", { name: "Publicar" }).click();
  await expect(page.getByRole("article").filter({ hasText: content })).toBeVisible();
});

test("a forgotten password is reset through the emailed link", async ({ page, request }) => {
  const bruno = newUser("Bruno");
  await registerVerified(request, bruno);

  await page.goto("/login");
  await page.getByRole("link", { name: "Esqueceu a senha?" }).click();
  await page.getByLabel("Email").fill(bruno.email);
  await page.getByRole("button", { name: "Enviar link" }).click();
  await expect(page.getByRole("status")).toContainText(bruno.email);

  await page.goto(linkIn(await latestEmail(bruno.email, /Redefina sua senha/)));
  await expect(page).toHaveURL(/\/reset-password$/);
  await page.getByLabel("Nova senha", { exact: true }).fill("uma-senha-nova-456");
  await page.getByLabel("Repita a nova senha").fill("uma-senha-nova-456");
  await page.getByRole("button", { name: "Salvar nova senha" }).click();
  await page.getByRole("link", { name: "Entrar com a nova senha" }).click();

  await page.getByLabel("Email").fill(bruno.email);
  await page.getByLabel("Senha").fill("uma-senha-nova-456");
  await page.getByRole("button", { name: "Entrar" }).click();
  await expect(page.getByRole("heading", { level: 1, name: bruno.name })).toBeVisible();
});
