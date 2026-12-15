import { test, expect } from "@playwright/test";
import { preparar } from "./fixtures";

for (const largura of [320, 1440]) {
  test(`central de ajuda abre, busca e cabe em ${largura}px`, async ({ page }) => {
    await preparar(page);
    await page.setViewportSize({ width: largura, height: 900 });
    await page.goto("/dashboard");

    await page.getByRole("link", { name: "Ajuda", exact: true }).click();
    await expect(page).toHaveURL(/\/ajuda$/);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Central de ajuda");
    await expect(page.locator(".ajuda-card")).toHaveCount(11);

    await page.getByLabel("Buscar na ajuda").fill("nota fiscal");
    await expect(page.getByText("Importar nota fiscal", { exact: true })).toBeVisible();
    await expect(page.getByText("Registrar consumo", { exact: true })).toHaveCount(0);

    await page.getByText("Importar nota fiscal", { exact: true }).click();
    await expect(page).toHaveURL(/\/ajuda\/nota-fiscal$/);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Importar nota fiscal");
    await expect(page.locator(".ajuda-figura img")).toBeVisible();
    await expect(page.locator(".ajuda-passo")).toHaveCount(6);
    await expect(page.getByText("Erros comuns", { exact: true })).toBeVisible();

    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  });
}

test("artigos respeitam o perfil e o link de ajuda fica no topo", async ({ page }) => {
  await preparar(page, "COZINHA");
  await page.goto("/estoque");

  await expect(page.locator(".topbar").getByRole("link", { name: "Ajuda", exact: true })).toBeVisible();
  const ajudaTopo = page.locator(".topbar").getByRole("link", { name: "Ajuda", exact: true });
  const configTopo = page.locator(".topbar").getByRole("button", { name: "Configurações", exact: true });
  const sinoTopo = page.locator(".topbar").getByRole("button", { name: /Alertas/ });
  await expect(ajudaTopo).toHaveClass(/topbar__action/);
  const [caixaAjuda, caixaConfig, caixaSino] = await Promise.all([
    ajudaTopo.boundingBox(), configTopo.boundingBox(), sinoTopo.boundingBox(),
  ]);
  expect(caixaAjuda!.width).toBe(caixaSino!.width);
  expect(caixaAjuda!.height).toBe(caixaSino!.height);
  expect(caixaConfig!.width).toBe(caixaSino!.width);
  expect(caixaConfig!.height).toBe(caixaSino!.height);
  for (const alvo of [ajudaTopo, configTopo, sinoTopo]) {
    await expect(alvo).toHaveCSS("background-color", "rgb(255, 255, 255)");
  }
  await page.getByRole("link", { name: "Ajuda", exact: true }).click();
  await expect(page.locator(".ajuda-card")).toHaveCount(8);

  await page.goto("/ajuda/consumo");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Registrar consumo");

  await page.goto("/ajuda/relatorios-cmv");
  await expect(page.getByText("Este artigo não está disponível para o seu perfil")).toBeVisible();
  await page.getByRole("link", { name: "Voltar para a ajuda" }).click();
  await expect(page).toHaveURL(/\/ajuda$/);
});

test("plataforma vê o roteiro dela na central de ajuda", async ({ page }) => {
  await preparar(page, "PLATAFORMA");
  await page.goto("/ajuda");

  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Central de ajuda");
  await expect(page.locator(".ajuda-card")).toHaveCount(5);
  await expect(page.getByText("Painel da plataforma", { exact: true })).toBeVisible();
  await expect(page.getByText("Registrar consumo", { exact: true })).toHaveCount(0);
});
