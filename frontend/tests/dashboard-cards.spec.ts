import { test, expect, type Locator, type Page } from "@playwright/test";
import { preparar } from "./fixtures";

const DESTINOS = [
  { label: "Produtos ativos", to: "/catalogo", title: "Catálogo" },
  { label: "Estoque baixo", to: "/estoque", title: "Estoque" },
  { label: "Próximos a vencer", to: "/estoque", title: "Estoque" },
  { label: "Vencidos", to: "/desperdicio", title: "Desperdício" },
  { label: "Embalagens abertas", to: "/desperdicio", title: "Desperdício" },
  { label: "Balanços pendentes", to: "/balanco", title: "Balanço físico" },
];

const ALERTAS = [
  { id: 1, tipo: "PROXIMO_VENCIMENTO", mensagem: "Lote L-000123 de Leite integral vence em 2 dias (2026-12-21).", dataGeracao: "2026-12-19T09:15:00", visualizado: false },
  { id: 2, tipo: "DIFERENCA_ESTOQUE", mensagem: "Diferença no balanço de Queijo mussarela: faltam 0,350 KG.", dataGeracao: "2026-12-18T18:05:00", visualizado: false },
];

async function prepararDashboard(page: Page, perfil = "ADMIN", zero = false, alertas?: typeof ALERTAS) {
  const estado = await preparar(page, perfil);
  await page.route("**/api/dashboard/resumo**", route => route.fulfill({ json: {
    totalProdutosAtivos: zero ? 0 : 125, produtosEstoqueBaixo: zero ? 0 : 3,
    lotesProximosVencimento: zero ? 0 : 2, lotesVencidos: zero ? 0 : 1,
    produtosAbertosAtivos: zero ? 0 : 4, balancosPendentes: zero ? 0 : 1,
    cmvPeriodo: 100, cmvPercentual: 10, cmvIdeal: 30, receitaBase: 1000,
    diasFaturamentoPendentes: 0, receitaPorPeriodo: false, valorDesperdicioPeriodo: 0,
    perdasNaoExplicadasPeriodo: 0, valorAjustesPositivosBalancos: 0, diferencaCmvParaMeta: -20,
  } }));
  if (alertas) {
    await page.route("**/api/alertas**", route => {
      const url = new URL(route.request().url());
      if (url.pathname === "/api/alertas/abertos") return route.fulfill({ json: alertas.length });
      if (url.pathname === "/api/alertas") return route.fulfill({ json: alertas });
      return route.fulfill({ json: {} });
    });
  }
  await page.goto("/dashboard");
  return estado;
}

for (const width of [320, 1024]) {
  test(`Precisa de atenção segue a leitura da Central de alertas em ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await prepararDashboard(page, "ADMIN", false, ALERTAS);
    const item = page.locator(".alert-list__item").first();
    const tipo = await item.locator(".badge").boundingBox();
    const corpo = await item.locator(".alert-list__body").boundingBox();
    const acao = await item.getByRole("button", { name: "Marcar como visto" }).boundingBox();
    expect(tipo!.y + tipo!.height).toBeLessThanOrEqual(corpo!.y);
    expect(acao!.x).toBeGreaterThanOrEqual(corpo!.x + corpo!.width);
    expect(corpo!.width).toBeGreaterThanOrEqual(120);
    expect(acao!.height).toBeGreaterThanOrEqual(44);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  });
}

test("Precisa de atenção mantém tipo, texto e ação na mesma linha em 1440px", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await prepararDashboard(page, "ADMIN", false, ALERTAS);
  const item = page.locator(".alert-list__item").first();
  const tipo = await item.locator(".badge").boundingBox();
  const corpo = await item.locator(".alert-list__body").boundingBox();
  const acao = await item.getByRole("button", { name: "Marcar como visto" }).boundingBox();
  expect(tipo!.x + tipo!.width).toBeLessThanOrEqual(corpo!.x);
  expect(corpo!.x + corpo!.width).toBeLessThanOrEqual(acao!.x);
  expect(corpo!.width).toBeGreaterThanOrEqual(180);
});

for (const width of [320, 1440]) {
  test(`ADMIN abre os seis cards do Dashboard em ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await prepararDashboard(page);
    const cards = page.locator(".stat-grid");
    await expect(cards.getByRole("link")).toHaveCount(6);
    const resumo = page.locator(".grid-2");
    await expect(resumo.locator(":scope > .card")).toHaveCount(2);
    await expect(page.getByRole("heading", { name: "Precisa de atenção", exact: true })).toBeVisible();
    expect(await resumo.evaluate(el => getComputedStyle(el).gridTemplateColumns.split(" ").length))
      .toBe(width <= 960 ? 1 : 2);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    for (const destino of DESTINOS) {
      const link = cards.getByRole("link", { name: new RegExp(`^${destino.label}`) });
      await expect(link).toHaveAttribute("href", destino.to);
      const bounds = await link.boundingBox();
      expect(bounds!.width).toBeGreaterThanOrEqual(44);
      expect(bounds!.height).toBeGreaterThanOrEqual(44);
      await link.click();
      await expect(page).toHaveURL(new RegExp(`${destino.to}$`));
      await expect(page.getByRole("heading", { level: 1, name: destino.title, exact: true })).toBeVisible();
      await page.goBack();
      await expect(cards.getByRole("link")).toHaveCount(6);
    }
  });
}

test("cards aceitam Tab e Enter, preservando cores e indicadores zerados", async ({ page }) => {
  await prepararDashboard(page, "ADMIN", true);
  const links = page.locator(".stat-grid").getByRole("link");
  await expect(links).toHaveCount(6);
  await expect(links.first().locator(".stat__value")).toHaveText("0");
  const original = await links.first().locator(".stat__value").evaluate(e => getComputedStyle(e).color);
  expect(original).toBe(await page.locator("body").evaluate(e => getComputedStyle(e).color));
  await links.first().hover();
  expect(await links.first().evaluate(e => getComputedStyle(e).textDecorationLine)).toBe("none");
  await links.first().focus();
  await page.keyboard.press("Tab");
  await expect(links.nth(1)).toBeFocused();
  expect(await links.nth(1).evaluate(e => getComputedStyle(e).boxShadow)).not.toBe("none");
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/\/estoque$/);
});

for (const width of [320, 1440]) {
  test(`NUTRICIONISTA vê CMV em largura total sem áreas operacionais restritas em ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    const estado = await prepararDashboard(page, "NUTRICIONISTA");
    const cards = page.locator(".stat-grid");
    await expect(cards.locator(".stat")).toHaveCount(6);
    await expect(cards.getByRole("link")).toHaveCount(0);
    await expect(cards.locator("[tabindex]")).toHaveCount(0);
    for (const destino of DESTINOS) await expect(cards.getByText(destino.label, { exact: true })).toBeVisible();
    const resumo = page.locator(".grid-2");
    await expect(resumo.locator(":scope > .card")).toHaveCount(1);
    expect(await resumo.evaluate(el => getComputedStyle(el).gridTemplateColumns.split(" ").length)).toBe(1);
    const larguraCmv = await resumo.locator(":scope > .card").evaluate(el => el.getBoundingClientRect().width);
    const larguraDisponivel = await cards.evaluate(el => el.getBoundingClientRect().width);
    expect(Math.abs(larguraCmv - larguraDisponivel)).toBeLessThanOrEqual(1);
    await expect(page.getByRole("heading", { name: "Precisa de atenção", exact: true })).toHaveCount(0);
    await expect(page.getByRole("button", { name: /^Alertas/ })).toHaveCount(0);
    await expect(page.getByRole("textbox", { name: "Faturamento do dia (R$)", exact: true })).toBeVisible();
    expect(estado.consultas.some(path => /^\/api\/(estoque|produtos|balancos$|produtos-abertos|alertas)/.test(path))).toBe(false);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({ path: test.info().outputPath(`dashboard-nutricionista-${width}.png`), fullPage: true });
    await page.getByRole("link", { name: "Relatórios", exact: true }).click();
    await expect(page).toHaveURL(/\/relatorios$/);
  });
}

async function deslocamento(control: Locator) {
  return control.evaluate(el => {
    const matrix = new DOMMatrix(getComputedStyle(el).transform);
    return [Math.round(matrix.m41 * 100) / 100, Math.round(matrix.m42 * 100) / 100];
  });
}

for (const width of [320, 1440]) {
  test(`efeito tátil pressiona e retorna sem alterar a navegação em ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 1000 });
    await prepararDashboard(page);
    const card = page.locator(".stat-grid").getByRole("link", { name: /^Embalagens abertas/ });
    await expect(card).toHaveClass(/dashboard-tactile-control/);
    await card.scrollIntoViewIfNeeded();
    await page.screenshot({ path: test.info().outputPath(`dashboard-tactile-${width}.png`) });
    await card.hover();
    await page.mouse.down();
    await expect.poll(() => deslocamento(card)).toEqual([-1, 6]);
    await page.screenshot({ path: test.info().outputPath(`dashboard-tactile-${width}-pressionado.png`) });
    await page.mouse.move(1, 1);
    await page.mouse.up();
    await expect.poll(() => deslocamento(card)).toEqual([0, 0]);
    await expect(page).toHaveURL(/\/dashboard$/);
    // O canto superior também continua acionável durante a animação.
    await card.click({ position: { x: 12, y: 3 }, delay: 100 });
    await expect(page).toHaveURL(/\/desperdicio$/);
    await expect(page.getByRole("heading", { name: "Embalagens abertas", exact: true })).toBeVisible();
    await expect(page.locator(".dashboard-tactile-control")).toHaveCount(0);
  });
}

test("Visão geral mantém o botão de salvar faturamento acessível por teclado", async ({ page }) => {
  await prepararDashboard(page);
  const salvar = page.getByRole("button", { name: "Salvar faturamento", exact: true });
  await expect(salvar).toBeDisabled();
  await expect(salvar).toHaveClass(/btn--raised/);
  await expect(salvar).not.toHaveClass(/dashboard-tactile-control/);
  await expect(page.getByRole("button", { name: "Recarregar faturamento", exact: true })).toHaveCount(0);
  const valor = page.getByRole("textbox", { name: "Faturamento do dia (R$)", exact: true });
  await valor.fill("100");
  await valor.press("Tab");
  await expect(salvar).toBeFocused();
  expect(await salvar.evaluate(el => getComputedStyle(el).outlineStyle)).toBe("solid");
  await expect(page.locator(".bell__btn")).not.toHaveClass(/dashboard-tactile-control/);
});

test("cancelamento de toque e perda de foco soltam o controle", async ({ page }) => {
  await prepararDashboard(page);
  const card = page.locator(".stat-grid").getByRole("link").first();
  await card.dispatchEvent("pointerdown", { button: 0, isPrimary: true, pointerId: 7, pointerType: "touch" });
  await expect.poll(() => deslocamento(card)).toEqual([-1, 6]);
  await page.evaluate(() => window.dispatchEvent(new PointerEvent("pointercancel", { pointerId: 7 })));
  await expect.poll(() => deslocamento(card)).toEqual([0, 0]);
  await card.dispatchEvent("pointerdown", { button: 0, isPrimary: true, pointerId: 8, pointerType: "touch" });
  await expect.poll(() => deslocamento(card)).toEqual([-1, 6]);
  await page.evaluate(() => window.dispatchEvent(new Event("blur")));
  await expect.poll(() => deslocamento(card)).toEqual([0, 0]);
});

test("movimento reduzido não desloca controles e outras telas não recebem o efeito", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await prepararDashboard(page);
  const card = page.locator(".stat-grid").getByRole("link").first();
  await card.hover();
  await page.mouse.down();
  expect(await deslocamento(card)).toEqual([0, 0]);
  expect(await card.evaluate(el => parseFloat(getComputedStyle(el).transitionDuration))).toBeLessThanOrEqual(0.001);
  await page.mouse.move(1, 1);
  await page.mouse.up();
  await page.goto("/usuarios");
  await expect(page.getByRole("button", { name: "Novo usuário", exact: true })).toBeVisible();
  await expect(page.locator(".dashboard-tactile-control")).toHaveCount(0);
});

test("alterar movimento reduzido com a página aberta interrompe e reativa a pressão", async ({ page }) => {
  await prepararDashboard(page);
  const card = page.locator(".stat-grid").getByRole("link").first();
  await card.dispatchEvent("pointerdown", { button: 0, isPrimary: true, pointerId: 9 });
  await expect.poll(() => deslocamento(card)).toEqual([-1, 6]);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(page.locator(".dashboard-tactile")).toHaveAttribute("data-reduced-motion", "true");
  await expect.poll(() => deslocamento(card)).toEqual([0, 0]);
  await card.dispatchEvent("pointerdown", { button: 0, isPrimary: true, pointerId: 10 });
  expect(await deslocamento(card)).toEqual([0, 0]);
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await expect(page.locator(".dashboard-tactile")).toHaveAttribute("data-reduced-motion", "false");
  await card.dispatchEvent("pointerdown", { button: 0, isPrimary: true, pointerId: 11 });
  await expect.poll(() => deslocamento(card)).toEqual([-1, 6]);
  await card.dispatchEvent("pointercancel", { pointerId: 11 });
  await expect.poll(() => deslocamento(card)).toEqual([0, 0]);
});
