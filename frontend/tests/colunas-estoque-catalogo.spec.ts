import { test, expect, type Page } from "@playwright/test";
import { preparar } from "./fixtures";

async function prepararTabelas(page: Page, tela: "estoque" | "catalogo") {
  await preparar(page);
  const consultas: URL[] = [];
  const dados = Array.from({ length: 62 }, (_, indice) => ({ id: indice + 1, version: 0, ativo: indice !== 60,
    nome: `Produto ${String(indice + 1).padStart(3, "0")}`, categoriaId: indice === 61 ? 125 : indice % 2 + 1,
    categoriaNome: `Categoria ${String(indice === 61 ? 125 : indice % 2 + 1).padStart(3, "0")}`,
    unidadeMedida: indice % 2 ? "UN" : "KG", saldoAtual: indice === 61 ? 1000 : indice + 1,
    codigoBarras: `COD${indice + 1}`, possuiLotesVencidos: indice === 4, proximoVencimento: false, abaixoDoMinimo: false, possuiItensAbertos: false,
  }));
  for (const caminho of ["**/api/estoque/pagina?**", "**/api/produtos?**"]) await page.route(caminho, route => {
    const url = new URL(route.request().url()); consultas.push(url);
    const s = url.searchParams;
    let lista = dados.filter(p => (tela === "estoque" || s.get("ativo") !== "INATIVOS") ? (s.get("ativo") === "TODOS" || p.ativo) : !p.ativo);
    if (s.get("categoriaId")) lista = lista.filter(p => String(p.categoriaId) === s.get("categoriaId"));
    if (s.get("unidade")) lista = lista.filter(p => p.unidadeMedida === s.get("unidade"));
    if (s.get("situacao") === "VENCIDO") lista = lista.filter(p => p.possuiLotesVencidos);
    if (s.get("q")) lista = lista.filter(p => `${p.nome} ${p.categoriaNome}`.toLowerCase().includes(s.get("q")!.toLowerCase()));
    const ordem = s.get("ordenar") ?? (tela === "estoque" ? "produto" : "id");
    const campo = { id: "id", produto: "nome", categoria: "categoriaNome", unidade: "unidadeMedida", saldo: "saldoAtual", situacao: "ativo" }[ordem] ?? "nome";
    lista.sort((a, b) => {
      const x = a[campo as keyof typeof a], y = b[campo as keyof typeof b];
      return (typeof x === "number" && typeof y === "number" ? x - y : String(x).localeCompare(String(y))) * (s.get("direcao") === "desc" ? -1 : 1);
    });
    const number = Number(s.get("page") ?? 0), size = Number(s.get("size") ?? 25);
    return route.fulfill({ json: { content: lista.slice(number * size, (number + 1) * size).map(p => tela === "estoque" ? { ...p, produtoId: p.id, produtoNome: p.nome, valorEstoque: p.saldoAtual * 2 } : p),
      number, size, totalElements: lista.length, totalPages: Math.ceil(lista.length / size), valorTotal: lista.reduce((total, p) => total + p.saldoAtual * 2, 0) } });
  });
  await page.goto(`/${tela}`);
  await expect(page.locator("tbody tr").first()).toContainText("Produto");
  return consultas;
}

async function abrirPainelColunas(page: Page) {
  const painel = page.locator(".table-colunas-mobile:visible");
  if (!(await painel.count())) return;
  const toggle = painel.locator(".table-colunas-mobile__toggle");
  if ((await toggle.getAttribute("aria-expanded")) !== "true") await toggle.click();
  await expect(toggle).toHaveAttribute("aria-expanded", "true");
}

async function abrirColuna(page: Page, nome: string) {
  await abrirPainelColunas(page);
  await page.getByRole("button", { name: `Opções da coluna ${nome}`, exact: true }).click();
  const menu = page.getByRole("dialog", { name: `Opções da coluna ${nome}`, exact: true });
  await expect(menu).toBeVisible();
  return menu;
}

for (const tela of ["estoque", "catalogo"] as const) {
  for (const largura of [390, 1440]) test(`${tela}: filtros no título usam todas as categorias e podem ser retirados sem resultados em ${largura}px`, async ({ page }, testInfo) => {
    await page.setViewportSize({ width: largura, height: 1000 });
    const consultas = await prepararTabelas(page, tela);
    const categoria = await abrirColuna(page, "Categoria");
    await categoria.getByRole("searchbox").fill("125");
    await expect(categoria.getByRole("button", { name: "Categoria 125", exact: true })).toBeVisible();
    await categoria.screenshot({ path: testInfo.outputPath(`categorias-${tela}-${largura}.png`) });
    const caixa = await categoria.boundingBox();
    expect(caixa!.x).toBeGreaterThanOrEqual(0); expect(caixa!.x + caixa!.width).toBeLessThanOrEqual(largura);
    await categoria.getByRole("button", { name: "Categoria 125", exact: true }).click();
    await expect(page.locator("tbody tr")).toHaveCount(1);
    await expect(page.locator("tbody tr").first()).toContainText("Produto 062");
    expect(consultas.at(-1)!.searchParams.get("categoriaId")).toBe("125");
    const unidade = await abrirColuna(page, "Unidade");
    await unidade.getByRole("button", { name: "KG", exact: true }).click();
    await expect(page.getByText("Nada com esses filtros", { exact: true })).toBeVisible();
    await abrirColuna(page, "Unidade");
    await page.getByRole("dialog").getByRole("button", { name: "Todas as unidades", exact: true }).click();
    await expect(page.locator("tbody tr").first()).toContainText("Produto 062");
    await page.getByRole("button", { name: "Limpar filtros e ordenação", exact: true }).click();
    await expect(page.getByText("Nada com esses filtros", { exact: true })).toHaveCount(0);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1);
  });

  test(`${tela}: saldo ordena numericamente e filtros reiniciam a página mantendo a ordenação`, async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 1000 });
    const consultas = await prepararTabelas(page, tela);
    const saldo = await abrirColuna(page, "Saldo");
    await saldo.getByRole("button", { name: "Do maior para o menor", exact: true }).click();
    await expect(page.locator("tbody tr").first()).toContainText("Produto 062");
    await expect(page.getByRole("columnheader").filter({ has: page.getByRole("button", { name: "Opções da coluna Saldo", exact: true }) })).toHaveAttribute("aria-sort", "descending");
    await page.getByRole("button", { name: "Próxima", exact: true }).click();
    await expect.poll(() => consultas.at(-1)!.searchParams.get("page")).toBe("1");
    await abrirColuna(page, "Categoria");
    await page.getByRole("dialog").getByRole("button", { name: "Categoria 001", exact: true }).click();
    await expect.poll(() => Object.fromEntries(consultas.at(-1)!.searchParams)).toMatchObject({ page: "0", ordenar: "saldo", direcao: "desc", categoriaId: "1" });
    await expect(page.locator("tbody tr").first()).toContainText("Produto 059");
  });

  test(`${tela}: situação filtra e o menu funciona por teclado e fecha ao sair`, async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 1000 });
    await prepararTabelas(page, tela);
    const botao = page.getByRole("button", { name: "Opções da coluna Situação", exact: true });
    await botao.focus(); await page.keyboard.press("ArrowDown");
    const menu = page.getByRole("dialog", { name: "Opções da coluna Situação", exact: true });
    await expect(menu.getByRole("button").first()).toBeFocused();
    await page.keyboard.press("Escape");
    await expect(menu).toHaveCount(0); await expect(botao).toBeFocused();
    await botao.click();
    await menu.getByRole("button", { name: tela === "estoque" ? "Vencido" : "Inativos", exact: true }).click();
    await expect(page.locator("tbody tr")).toHaveCount(1);
    await expect(page.locator("tbody tr").first()).toContainText(tela === "estoque" ? "Produto 005" : "Produto 061");
    await abrirColuna(page, "Produto");
    await page.getByRole("heading", { name: tela === "estoque" ? "Estoque" : "Catálogo", exact: true }).click();
    await expect(page.getByRole("dialog")).toHaveCount(0);
  });
}

for (const tela of ["estoque", "catalogo"] as const) {
  for (const largura of [320, 390]) test(`${tela}: opções das colunas ficam recolhidas e abrem em grade sem estourar em ${largura}px`, async ({ page }) => {
    await page.setViewportSize({ width: largura, height: 1000 });
    await prepararTabelas(page, tela);
    const painel = page.locator(".table-colunas-mobile");
    const toggle = painel.locator(".table-colunas-mobile__toggle");
    await expect(painel).toBeVisible();
    await expect(toggle).toHaveAttribute("aria-expanded", "false");
    await expect(toggle).toContainText("Ordenar e filtrar");
    await expect(painel.locator(".table-colunas-mobile__painel")).toBeHidden();
    expect((await painel.boundingBox())!.height).toBeLessThanOrEqual(64);
    await toggle.click();
    await expect(toggle).toHaveAttribute("aria-expanded", "true");
    const botoes = painel.locator(".table-colunas-mobile__grade .coluna-menu__botao");
    await expect(botoes).toHaveCount(tela === "estoque" ? 7 : 6);
    for (const caixa of await botoes.evaluateAll(lista => lista.map(b => {
      const r = b.getBoundingClientRect();
      return { w: r.width, h: r.height, x: r.x, direita: r.right, overflow: b.scrollWidth - b.clientWidth };
    }))) {
      expect(caixa.h).toBeGreaterThanOrEqual(44);
      expect(caixa.w).toBeGreaterThanOrEqual(100);
      expect(caixa.x).toBeGreaterThanOrEqual(0);
      expect(caixa.direita).toBeLessThanOrEqual(largura);
      expect(caixa.overflow).toBeLessThanOrEqual(1);
    }
    const situacao = await abrirColuna(page, "Situação");
    await situacao.getByRole("button", { name: tela === "estoque" ? "Vencido" : "Inativos", exact: true }).click();
    await expect(page.locator("tbody tr")).toHaveCount(1);
    await expect(page.locator("tbody tr").first()).toContainText(tela === "estoque" ? "Produto 005" : "Produto 061");
    await expect(toggle).toContainText("1 filtro ativo");
    await expect(painel.locator(".coluna-menu__botao--filtrado")).toHaveCount(1);
    await toggle.click();
    await expect(toggle).toHaveAttribute("aria-expanded", "false");
    await expect(painel.locator(".table-colunas-mobile__painel")).toBeHidden();
    await expect(toggle).toContainText("1 filtro ativo");
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1);
  });
}

test("movimentacoes: painel de ordenação e filtros recolhe, abre e mantém o resumo no celular", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 1000 });
  await preparar(page);
  await page.route("**/api/movimentacoes**", route => route.fulfill({ json: [
    { id: 1, tipo: "ENTRADA", dataHora: "2026-12-15T15:46:00", usuarioId: 1, usuarioNome: "Responsável A",
      produtoId: 1, produtoNome: "Produto 001", loteId: 1, loteCodigo: "LOTE-1", quantidade: 5, unidadeMedida: "UN",
      valorTotalPago: 50, observacao: "Compra de teste" },
  ] }));
  await page.goto("/movimentacoes");
  await expect(page.locator("tbody tr").first()).toContainText("Compra de teste");
  const painel = page.locator(".table-colunas-mobile");
  const toggle = painel.locator(".table-colunas-mobile__toggle");
  await expect(toggle).toHaveAttribute("aria-expanded", "false");
  await expect(toggle).toContainText("Ordenado por Quando");
  await toggle.click();
  await expect(toggle).toHaveAttribute("aria-expanded", "true");
  const botoes = painel.locator(".table-colunas-mobile__grade .coluna-menu__botao");
  await expect(botoes).toHaveCount(8);
  await expect(botoes.filter({ hasText: "Quantidade" })).toBeVisible();
  await toggle.click();
  await expect(toggle).toHaveAttribute("aria-expanded", "false");
  await expect(painel.locator(".table-colunas-mobile__painel")).toBeHidden();
  const tipo = await abrirColuna(page, "Tipo");
  await tipo.getByRole("button", { name: "Entrada", exact: true }).click();
  await expect(page.locator("tbody tr")).toHaveCount(1);
  await expect(toggle).toContainText("1 filtro ativo");
  await expect(painel.locator(".coluna-menu__botao--filtrado")).toHaveCount(1);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1);
});
