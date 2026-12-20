import { expect, test } from "@playwright/test";
import { newUser, registerVerified, signIn } from "./support/users";

test("a member downloads their résumé and shares a link that previews well", async ({ page, request }) => {
  const ana = newUser("Ana");
  await registerVerified(request, ana);
  await signIn(page, ana);

  const download = page.waitForEvent("download");
  await page.getByRole("link", { name: "Baixar meu currículo" }).click();
  expect((await download).suggestedFilename()).toBe(`curriculo-${ana.username}.pdf`);

  // What a link-preview crawler sees: server-rendered HTML through the web app's own address.
  const shared = await request.get(`/u/${ana.username}`);
  expect(shared.status()).toBe(200);
  const html = await shared.text();
  expect(html).toContain(`<meta property="og:title" content="${ana.name} (@${ana.username}) · Wint">`);
  expect(shared.headers()["content-security-policy"]).toContain("default-src 'none'");

  await page.goto(`/u/${ana.username}`);
  await page.getByRole("link", { name: "Ver perfil completo na Wint" }).click();
  await expect(page.getByRole("heading", { level: 1, name: ana.name })).toBeVisible();
});
