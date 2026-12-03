import { test, expect } from "@playwright/test";
import { preparar } from "./fixtures";

test("consumo oferece 30 e 50 itens nas listas de produtos e histórico", async ({ page }) => {
  await preparar(page, "COZINHA");
  const produtos = Array.from({ length: 61 }, (_, i) => ({
    produtoId: i + 1,
    produtoNome: `Produto ${String(i + 1).padStart(3, "0")}`,
    categoriaNome: "Categoria teste",
    unidadeMedida: "KG",
    saldoAtual: 10,
    saldoDisponivelConsumo: 10,
    valorEstoque: 100,
  }));
  const consumos = produtos.map((produto, i) => ({
    id: i + 1,
    tipo: "CONSUMO",
    produtoId: produto.produtoId,
    produtoNome: produto.produtoNome,
    unidadeMedida: "KG",
    quantidade: 1,
    dataHora: new Date().toISOString(),
    loteCodigo: `LOTE-${i + 1}`,
    custoConsumo: 10,
  }));

  await page.route("**/api/estoque", route => route.fulfill({ json: produtos }));
  await page.route("**/api/movimentacoes**", route => route.fulfill({ json: consumos }));
  await page.goto("/consumo");

  const paginacaoProdutos = page.locator(".consumo-card .paginacao");
  await expect(page.locator(".consumo-produtos > section")).toHaveCount(30);
  await expect(paginacaoProdutos.getByLabel("Registros por página")).toHaveValue("30");
  await paginacaoProdutos.getByLabel("Registros por página").selectOption("50");
  await expect(page.locator(".consumo-produtos > section")).toHaveCount(50);
  await paginacaoProdutos.getByLabel("Registros por página").selectOption("30");
  await paginacaoProdutos.getByRole("button", { name: "Próxima", exact: true }).click();
  await expect(page.getByRole("region", { name: "Produto 031", exact: true })).toBeVisible();

  const paginacaoHistorico = page.locator(".paginacao").last();
  await expect(paginacaoHistorico.getByLabel("Registros por página")).toHaveValue("30");
  await expect(page.getByRole("row")).toHaveCount(31);
  await paginacaoHistorico.getByLabel("Registros por página").selectOption("50");
  await expect(page.getByRole("row")).toHaveCount(51);
});
