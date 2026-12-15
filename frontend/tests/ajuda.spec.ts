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
    await expect(page.locator(".ajuda-card")).toHaveCount(13);
    await expect(page.getByRole("heading", { name: "Relatórios que viram decisão" })).toBeVisible();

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
  await expect(page.getByRole("heading", { name: "Relatórios que viram decisão" })).toHaveCount(0);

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
  await expect(page.getByRole("heading", { name: "Relatórios que viram decisão" })).toHaveCount(0);
  await expect(page.getByText("Painel da plataforma", { exact: true })).toBeVisible();
  await expect(page.getByText("Registrar consumo", { exact: true })).toHaveCount(0);
});

test("relatórios têm guia, rotina de análise e prints próprios", async ({ page }) => {
  await preparar(page);
  await page.goto("/ajuda");

  await page.getByRole("link", { name: "Ver guia dos relatórios", exact: true }).click();
  await expect(page).toHaveURL(/\/ajuda\/guia-dos-relatorios$/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Guia dos relatórios");
  await expect(page.locator(".ajuda-passo")).toHaveCount(9);
  await expect(page.locator(".ajuda-figura img")).toHaveAttribute("src", "/ajuda/relatorios-blocos.jpg");
  await expect(page.getByText("Reposição sugerida", { exact: true })).toBeVisible();

  await page.goto("/ajuda/rotina-de-relatorios");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Transformar relatórios em decisão");
  await expect(page.locator(".ajuda-passo")).toHaveCount(8);
  await expect(page.locator(".ajuda-figura img")).toHaveAttribute("src", "/ajuda/relatorios-exportar.jpg");

  await page.goto("/ajuda/relatorios-cmv");
  await expect(page.locator(".ajuda-passo")).toHaveCount(9);
  await expect(page.locator(".ajuda-figura img")).toHaveAttribute("src", "/ajuda/relatorios-cmv.jpg");
  await expect(page.getByText("O maior benefício do EstoQ", { exact: true })).toHaveCount(0);

  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
});

test("central reúne termos, privacidade e suporte", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await preparar(page);
  await page.goto("/ajuda");

  await expect(page.getByRole("link", { name: "Termos de Uso", exact: true })).toHaveAttribute("href", "/termos");
  await expect(page.getByRole("link", { name: "Política de Privacidade", exact: true })).toHaveAttribute("href", "/privacidade");
  await expect(
    page.getByText("Documentos disponíveis em português (Brasil). A consulta não solicita novo aceite.")
  ).toBeVisible();
  await expect(page.getByText("estoq.sistema@gmail.com", { exact: true })).toBeVisible();
  await expect(page.getByRole("link", { name: "Abrir e-mail", exact: true })).toHaveAttribute(
    "href", "mailto:estoq.sistema@gmail.com"
  );

  await page.getByRole("button", { name: "Copiar e-mail", exact: true }).click();
  await expect(page.getByRole("button", { name: "E-mail copiado", exact: true })).toBeVisible();
  await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toBe("estoq.sistema@gmail.com");

  await page.goto("/ajuda/estoque-catalogo");
  await expect(page.getByRole("link", { name: "Termos de Uso", exact: true })).toBeVisible();
  await expect(page.getByRole("button", { name: "Copiar e-mail", exact: true })).toBeVisible();
});
