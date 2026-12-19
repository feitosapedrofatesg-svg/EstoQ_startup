import { test, expect } from "@playwright/test";
import { preparar } from "./fixtures";

for (const largura of [320, 1440]) {
  test(`home da raiz mostra funcionalidades e leva ao login em ${largura}px`, async ({ page }) => {
    await preparar(page);
    await page.route("**/api/auth/me", route => route.fulfill({ status: 401, json: {} }));
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.setViewportSize({ width: largura, height: 900 });
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Menos desperdício");
    await expect(page.getByRole("img", { name: /Catálogo do EstoQ/ })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Relatórios e CMV" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Veja o CMV funcionando" })).toBeVisible();
    await expect(page.locator(".jornada__item")).toHaveCount(6);
    await expect(page.locator(".relatorio-card")).toHaveCount(8);
    await expect(page.locator(".duvida")).toHaveCount(7);
    await expect(page.getByText("reduz equivale a aproximadamente 1% do faturamento do mês.", { exact: false })).toBeVisible();
    await expect(page.locator('a[href^="mailto:"]')).toHaveCount(0);
    await expect(page.getByRole("contentinfo").getByRole("link")).toHaveCount(1);
    // Pontos abaixo da imagem; setas continuam centralizadas só sobre a foto.
    const pista = (await page.locator(".carrossel__pistas").boundingBox())!;
    const pontos = page.locator(".carrossel__pontos");
    const caixaPontos = (await pontos.boundingBox())!;
    expect(caixaPontos.y).toBeGreaterThanOrEqual(pista.y + pista.height - 1);
    expect(Math.abs(caixaPontos.x + caixaPontos.width / 2 - (pista.x + pista.width / 2))).toBeLessThan(1);
    const seta = (await page.getByRole("button", { name: "Próxima tela" }).boundingBox())!;
    expect(Math.abs(seta.y + seta.height / 2 - (pista.y + pista.height / 2))).toBeLessThan(1);
    await expect(pontos.getByRole("button")).toHaveCount(6);
    await page.getByRole("button", { name: "Tela 6 de 6: Central de alertas" }).click();
    await expect(page.locator(".carrossel__pista[data-ativo] img")).toHaveAttribute("src", "/print/alertas.jpg");
    await page.getByRole("button", { name: "Próxima tela" }).click();
    await expect(page.locator(".carrossel__pista[data-ativo] img")).toHaveAttribute("src", "/print/catalogo.jpg");
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
    await page.screenshot({ path: `/tmp/estoq-home-${largura}.png`, fullPage: true, animations: "disabled" });
    // a jornada e as dúvidas explicam a operação sem depender da central interna
    await expect(page.locator(".jornada__item").first()).toContainText("A mercadoria chega");
    const duvida = page.getByText("O EstoQ é um PDV?", { exact: true });
    await duvida.click();
    await expect(page.getByText("Não. Ele controla estoque, consumo, desperdício e CMV.", { exact: false })).toBeVisible();
    // simulador de CMV: consumo + desperdício, faturamento e meta
    await expect(page.locator(".simulador__valor")).toHaveText(/25\.800,00/);
    await page.getByLabel("Faturamento mensal").fill("200000");
    await expect(page.locator(".simulador__kpi--ponto strong")).toHaveText("R$ 2.000,00");
    await page.getByLabel("Consumo no período").fill("30000");
    await expect(page.locator(".simulador__valor")).toHaveText(/31\.800,00/);
    await expect(page.getByText("Dentro da meta", { exact: true })).toBeVisible();
    await page.getByLabel("Faturamento mensal").fill("50000");
    await expect(page.getByText("Acima da meta", { exact: true })).toBeVisible();
    await page.getByRole("main").getByRole("link", { name: "Entrar", exact: true }).first().click();
    await expect(page).toHaveURL(/\/login$/);
  });
}

for (const largura of [320, 1440]) {
  test(`apresentação e privacidade abrem sem login e cabem em ${largura}px`, async ({ page }) => {
    await preparar(page);
    await page.route("**/api/auth/me", route => route.fulfill({ status: 401, json: {} }));
    await page.setViewportSize({ width: largura, height: 900 });
    await page.goto("/sobre");
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Estoque e CMV");
    await expect(page.getByRole("link", { name: "Cadastrar minha cozinha" })).toHaveAttribute("href", "/registro");
    await expect(page.getByRole("link", { name: "Política de Privacidade", exact: true })).toHaveCount(0);
    await expect(page.getByRole("contentinfo").locator('a[href^="mailto:"]')).toHaveCount(0);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
    await page.screenshot({ path: `/tmp/estoq-sobre-${largura}.png`, fullPage: true });
    await page.goto("/privacidade");
    await expect(page).toHaveURL(/\/privacidade$/);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Política de Privacidade");
    await expect(page.getByRole("heading", { name: "Quando você entra com Google" })).toBeVisible();
    await expect(page.getByRole("contentinfo").locator('a[href^="mailto:"]')).toHaveCount(0);
    await expect(page.getByRole("link", { name: "estoq.sistema@gmail.com" }).first()).toHaveAttribute("href", "mailto:estoq.sistema@gmail.com");
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
    await page.screenshot({ path: `/tmp/estoq-privacidade-${largura}.png`, fullPage: true });
  });
}

for (const largura of [320, 1440]) {
  test(`vídeo da tela de login volta ao site em ${largura}px`, async ({ page }) => {
    await preparar(page);
    await page.route("**/api/auth/me", route => route.fulfill({ status: 401, json: {} }));
    await page.setViewportSize({ width: largura, height: 900 });
    await page.goto("/login");
    const voltar = page.getByRole("link", { name: "Voltar ao site", exact: true });
    await expect(voltar).toHaveAttribute("href", "/");
    await expect(page.locator(".login__back")).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
    await page.locator(".login__video").click({ position: { x: 250, y: 70 } });
    await expect(page).toHaveURL(/\/$/);
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Menos desperdício");
  });
}

test("página de privacidade também fica disponível durante uma sessão", async ({ page }) => {
  await preparar(page);
  await page.goto("/dashboard");
  await page.goto("/privacidade");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Política de Privacidade");
  await page.getByRole("link", { name: "Entrar", exact: true }).click();
  await expect(page).toHaveURL(/\/dashboard$/);
});
