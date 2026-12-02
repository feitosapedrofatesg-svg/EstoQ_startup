import { test, expect, type Page } from "@playwright/test";
import { preparar } from "./fixtures";

async function conferirArea(page: Page, largura: number, menuVisivel: boolean) {
  const inicio = menuVisivel ? 264 : 0;
  await expect.poll(async () => {
    const area = await page.locator(".main__inner").boundingBox();
    return area && { x: area.x, largura: area.width };
  }).toEqual({ x: inicio, largura: largura - inicio });
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1);
}

for (const largura of [1366, 1920, 2560]) {
  test(`desktop ocupa a largura disponível e libera o espaço do menu em ${largura}px`, async ({ page }, testInfo) => {
    await page.setViewportSize({ width: largura, height: 1080 });
    await preparar(page);
    await page.goto("/estoque");
    await expect(page.getByText("Ingrediente do restaurante A", { exact: true })).toBeVisible();
    await conferirArea(page, largura, true);
    const minimizar = page.getByRole("button", { name: "Minimizar menu", exact: true });
    await expect(minimizar).toHaveAttribute("aria-expanded", "true");
    await expect(minimizar).toHaveAttribute("aria-controls", "menu-principal");
    await expect(minimizar).not.toHaveClass(/btn--raised/);
    const botaoAberto = await minimizar.boundingBox();
    const lateral = await page.locator(".sidebar").boundingBox();
    expect(botaoAberto!.x).toBe(lateral!.x + lateral!.width);
    expect(botaoAberto!.width).toBe(32);
    await page.screenshot({ path: testInfo.outputPath("menu-expandido.png") });
    const tabela = await page.locator(".table-wrap").first().boundingBox();
    await minimizar.focus();
    await page.keyboard.press("Enter");
    await expect(page.getByRole("navigation", { name: "Navegação principal" })).toHaveCount(0);
    await conferirArea(page, largura, false);
    const expandir = page.getByRole("button", { name: "Expandir menu", exact: true });
    await expect(expandir).toHaveAttribute("aria-expanded", "false");
    await expect(expandir).toBeFocused();
    expect((await expandir.boundingBox())!.x).toBe(0);
    await expect(expandir).toHaveText("");
    const tabelaAmpla = await page.locator(".table-wrap").first().boundingBox();
    expect(tabelaAmpla!.width - tabela!.width).toBe(264);
    await page.screenshot({ path: testInfo.outputPath("menu-minimizado.png") });

    await page.reload();
    await expect(expandir).toBeVisible();
    await conferirArea(page, largura, false);
    await expandir.click();
    await expect(minimizar).toBeFocused();
    await conferirArea(page, largura, true);
    await page.getByRole("link", { name: "Catálogo", exact: true }).click();
    await expect(page).toHaveURL(/catalogo/);
    await conferirArea(page, largura, true);
    await page.reload();
    await expect(minimizar).toBeVisible();
    await conferirArea(page, largura, true);
  });
}

test("menu do celular continua sobreposto e não altera a preferência do desktop", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await preparar(page);
  await page.goto("/estoque");
  await page.getByRole("button", { name: "Minimizar menu", exact: true }).click();

  for (const largura of [390, 1280]) {
    await page.setViewportSize({ width: largura, height: 900 });
    const abrir = page.getByRole("button", { name: "Abrir menu", exact: true });
    await expect(abrir).toHaveAttribute("aria-expanded", "false");
    await expect(page.getByRole("link", { name: "Estoque", exact: true })).toHaveCount(0);
    await conferirArea(page, largura, false);
    await abrir.click();
    await expect(page.locator(".topbar").getByRole("button", { name: "Fechar menu", exact: true })).toHaveAttribute("aria-expanded", "true");
    await expect(page.getByRole("link", { name: "Estoque", exact: true })).toBeVisible();
    await conferirArea(page, largura, false);
    await page.keyboard.press("Escape");
    await expect(abrir).toBeFocused();
    await expect(abrir).toHaveAttribute("aria-expanded", "false");
    await abrir.click();
    await page.locator(".shell__scrim").click({ position: { x: largura - 20, y: 200 } });
    await expect(abrir).toBeFocused();
    await abrir.click();
    await page.getByRole("link", { name: "Catálogo", exact: true }).click();
    await expect(page).toHaveURL(/catalogo/);
    await expect(abrir).toHaveAttribute("aria-expanded", "false");
  }

  await page.setViewportSize({ width: 1281, height: 900 });
  await expect(page.getByRole("button", { name: "Expandir menu", exact: true })).toBeVisible();
  await conferirArea(page, 1281, false);
  await page.getByRole("button", { name: "Expandir menu", exact: true }).click();
  await conferirArea(page, 1281, true);
});

test("menu funciona quando o navegador bloqueia o armazenamento", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await preparar(page);
  await page.addInitScript(() => {
    Object.defineProperty(window, "localStorage", { get() { throw new Error("Armazenamento bloqueado"); } });
  });
  await page.goto("/estoque");
  await page.getByRole("button", { name: "Minimizar menu", exact: true }).click();
  await conferirArea(page, 1440, false);
  await page.getByRole("button", { name: "Expandir menu", exact: true }).click();
  await conferirArea(page, 1440, true);
});
