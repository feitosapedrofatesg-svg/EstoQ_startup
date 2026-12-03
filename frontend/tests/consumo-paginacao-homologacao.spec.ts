import { test, expect } from "@playwright/test";

const email = process.env.ESTOQ_TEST_EMAIL;
const senha = process.env.ESTOQ_TEST_SENHA;

test.skip(!process.env.PLAYWRIGHT_BASE_URL || !email || !senha,
  "Execute apontando para homologação e forneça as credenciais de teste pelo ambiente.");

test("homologação: lista de consumo alterna de 30 para 50 produtos", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto("/login");
  await page.locator("#login-email").fill(email!);
  await page.locator("#login-senha").fill(senha!);
  await page.getByRole("button", { name: "Entrar", exact: true }).click();
  await expect(page).not.toHaveURL(/\/login/);

  await page.getByRole("link", { name: "Consumo", exact: true }).click();
  const produtos = page.locator(".consumo-produtos > section");
  const seletor = page.locator(".consumo-card .paginacao").getByLabel("Registros por página");
  await expect(seletor).toHaveValue("30");
  await expect(produtos).toHaveCount(30);
  await seletor.selectOption("50");
  await expect(seletor).toHaveValue("50");
  await expect(produtos).toHaveCount(50);
  await expect(page.getByRole("region", { name: "Produto 031", exact: true })).toBeVisible();
});
