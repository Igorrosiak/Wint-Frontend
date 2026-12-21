import { expect, test } from "@playwright/test";
import { newUser, openAs, PASSWORD, registerVerified, signIn } from "./support/users";

test("an account can be deactivated, brought back and deleted for good", async ({ page, browser, request }) => {
  const ana = newUser("Ana");
  const bruno = newUser("Bruno");
  await registerVerified(request, ana);
  await registerVerified(request, bruno);
  const brunoPage = await openAs(browser, bruno);
  const anaHeading = brunoPage.getByRole("heading", { name: ana.name });

  await signIn(page, ana);
  await page.getByRole("link", { name: "Configurações da conta" }).click();
  await page.getByRole("button", { name: "Desativar conta" }).click();
  await page.getByLabel("Confirme sua senha").fill(PASSWORD);
  await page.getByRole("button", { name: "Desativar", exact: true }).click();
  await expect(page.getByText(/Sua conta foi desativada/)).toBeVisible();
  expect((await request.get(`/api/v1/users/${ana.username}`)).status()).toBe(404);

  await signIn(page, ana);
  await brunoPage.goto(`/profile/${ana.username}`);
  await expect(anaHeading).toBeVisible();

  await page.goto("/settings/account");
  await page.getByRole("button", { name: "Excluir conta" }).click();
  await page.getByLabel("Entendi que isso é permanente").check();
  await page.getByLabel("Confirme sua senha").fill(PASSWORD);
  await page.getByRole("button", { name: "Excluir para sempre" }).click();
  await expect(page.getByText(/foram excluídos/)).toBeVisible();

  await page.getByLabel("Email").fill(ana.email);
  await page.getByLabel("Senha").fill(PASSWORD);
  await page.getByRole("button", { name: "Entrar" }).click();
  await expect(page.getByRole("alert")).toBeVisible();
  expect((await request.get(`/api/v1/users/${ana.username}`)).status()).toBe(404);
});
