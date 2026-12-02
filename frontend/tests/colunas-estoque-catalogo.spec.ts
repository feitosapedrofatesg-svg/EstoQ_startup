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

async function abrirColuna(page: Page, nome: string) {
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
