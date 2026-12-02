import { test, expect, type Page } from "@playwright/test";
import { preparar } from "./fixtures";

const recebidos = [
  { itemId: 1, quantidadeRecebida: 2, unidadeRecebida: "PCT", lote: { id: 11, version: 0, codigo: "L-000011", produtoId: 1, produtoNome: "Arroz <seguro>", unidadeMedida: "KG", quantidadeInicial: 10, quantidadeAtual: 10, dataEntrada: "2026-12-01", dataValidade: "2027-12-31", loteFabricante: "FAB-001", precoUnitario: 2, vencido: false } },
  { itemId: 2, quantidadeRecebida: 3, unidadeRecebida: "UN", lote: { id: 12, version: 0, codigo: "L-000012", produtoId: 2, produtoNome: "Feijão", unidadeMedida: "KG", quantidadeInicial: 3, quantidadeAtual: 3, dataEntrada: "2026-12-01", dataValidade: null, precoUnitario: 2, vencido: false } },
];

async function prepararNota(page: Page, confirmada = false) {
  await preparar(page);
  const nota = { id: 1, version: 0, chave: "1".repeat(44), fornecedor: "Fornecedor de teste", documentoFornecedor: "123", numero: "1", serie: "1", emissao: "2026-12-01", valorTotal: 50, confirmada,
    avisos: [], itens: [1, 2, 3].map(id => ({ id, numero: id, codigo: String(id), descricao: id === 1 ? "Arroz" : id === 2 ? "Feijão" : "Item não recebido", unidadeNota: "UN", quantidadeNota: id === 1 ? 2 : 3, valorBruto: id === 3 ? 0 : 25, desconto: 0, valorRateado: 0, valorEntrada: id === 3 ? 0 : 25, produtoId: id, categoriaId: 1, nomeProduto: id === 1 ? "Arroz" : "Feijão", unidadeEstoque: "KG", fator: 1, quantidadeEntrada: confirmada ? 2 : null, validade: "2027-12-31", selecionado: id !== 3, embalagemConfirmada: true, incerto: false, movimentacaoId: confirmada && id !== 3 ? 100 + id : null })) };
  const estado = { confirmacoes: 0, leituras: 0 };
  await page.route("**/api/notas-fiscais/1", route => route.fulfill({ json: nota }));
  await page.route("**/api/notas-fiscais/1/confirmar", route => {
    estado.confirmacoes++; nota.confirmada = true;
    return route.fulfill({ json: nota });
  });
  await page.route("**/api/notas-fiscais/1/etiquetas", route => { estado.leituras++; return route.fulfill({ json: recebidos }); });
  await page.goto("/notas-fiscais?id=1");
  return estado;
}

test("confirmar a nota oferece todas as etiquetas e imprimir não repete a entrada", async ({ page }, testInfo) => {
  const estado = await prepararNota(page);
  await expect(page.getByRole("button", { name: "Imprimir etiquetas desta entrada", exact: true })).toHaveCount(0);
  await page.getByLabel("Conferi os itens, os descontos e os custos rateados").check();
  await page.getByRole("button", { name: "Confirmar entrada no estoque", exact: true }).click();
  const modal = page.getByRole("dialog", { name: "Etiquetas desta entrada", exact: true });
  await expect(modal).toBeVisible();
  await expect(modal.getByRole("listitem")).toHaveCount(2);
  await expect(modal.getByLabel("Etiquetas de Arroz <seguro>", { exact: true })).toHaveValue("2");
  await expect(modal.getByLabel("Etiquetas de Feijão", { exact: true })).toHaveValue("3");
  await expect(modal).not.toContainText("Item não recebido");
  const previa = page.frameLocator('iframe[title="Prévia das etiquetas desta entrada"]');
  await expect(previa.locator(".etiqueta")).toHaveCount(5);
  await expect(previa.locator(".etiqueta").first()).toContainText("Arroz <seguro>");
  await expect(previa.locator(".etiqueta").first()).toContainText("FAB-001");
  await expect(previa.locator(".etiqueta").last()).toContainText("Não informada");
  await expect(previa.locator("script")).toHaveCount(0);
  await modal.getByLabel("Etiquetas de Feijão", { exact: true }).fill("1");
  await expect(previa.locator(".etiqueta")).toHaveCount(3);
  const popupPromise = page.waitForEvent("popup");
  await modal.getByRole("button", { name: "Imprimir todas as etiquetas", exact: true }).click();
  const popup = await popupPromise;
  await expect(popup.locator(".etiqueta")).toHaveCount(3);
  await expect(popup.locator(".folha")).toHaveCount(1);
  await popup.emulateMedia({ media: "print" });
  await popup.pdf({ path: testInfo.outputPath("etiquetas-nota-a4.pdf"), preferCSSPageSize: true, printBackground: true });
  await popup.screenshot({ path: testInfo.outputPath("etiquetas-nota-a4.png") });
  await popup.close();
  await page.keyboard.press("Escape");
  await expect(modal).toHaveCount(0);
  await page.getByRole("button", { name: "Imprimir etiquetas desta entrada", exact: true }).click();
  await expect(modal).toBeVisible();
  expect(estado.confirmacoes).toBe(1);
});

test("lotes da nota cabem em uma impressão de várias folhas ou em etiquetas individuais", async ({ page }, testInfo) => {
  await prepararNota(page, true);
  await page.getByRole("button", { name: "Imprimir etiquetas desta entrada", exact: true }).click();
  const modal = page.getByRole("dialog");
  const previa = page.frameLocator('iframe[title="Prévia das etiquetas desta entrada"]');
  await modal.getByLabel("Etiquetas de Arroz <seguro>", { exact: true }).fill("20");
  await expect(previa.locator(".etiqueta")).toHaveCount(23);
  await expect(previa.locator(".folha")).toHaveCount(2);
  const popupPromise = page.waitForEvent("popup");
  await modal.getByRole("button", { name: "Imprimir todas as etiquetas", exact: true }).click();
  const popup = await popupPromise;
  await popup.emulateMedia({ media: "print" });
  await popup.pdf({ path: testInfo.outputPath("etiquetas-nota-a4-2-paginas.pdf"), preferCSSPageSize: true });
  await popup.close();
  await modal.getByLabel("Papel de impressão").selectOption("individual");
  await expect(previa.locator(".folha")).toHaveCount(0);
  await expect(previa.locator(".etiqueta")).toHaveCount(23);
  await modal.getByLabel("Etiquetas de Arroz <seguro>", { exact: true }).fill("0");
  await expect(previa.locator(".etiqueta")).toHaveCount(3);
  await modal.getByLabel("Etiquetas de Feijão", { exact: true }).fill("0");
  await expect(modal.getByRole("button", { name: "Imprimir todas as etiquetas", exact: true })).toBeDisabled();
  await modal.getByLabel("Etiquetas de Feijão", { exact: true }).fill("1.5");
  await expect(modal.getByRole("alert").last()).toContainText("Confira as dimensões");
  await expect(modal.getByRole("button", { name: "Imprimir todas as etiquetas", exact: true })).toBeDisabled();
});

for (const largura of [390, 768, 1440]) test(`lista de etiquetas da nota cabe em ${largura}px`, async ({ page }, testInfo) => {
  await page.setViewportSize({ width: largura, height: 900 });
  await prepararNota(page, true);
  await page.getByRole("button", { name: "Imprimir etiquetas desta entrada", exact: true }).click();
  const modal = page.getByRole("dialog");
  await expect(modal.getByLabel("Etiquetas de Feijão", { exact: true })).toBeVisible();
  expect(await modal.evaluate(el => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(1);
  await modal.screenshot({ path: testInfo.outputPath(`etiquetas-nota-${largura}.png`) });
});

test("falha ao carregar etiquetas permite tentar novamente sem confirmar a nota", async ({ page }) => {
  const estado = await prepararNota(page, true);
  await page.route("**/api/notas-fiscais/1/etiquetas", route => route.fulfill({ status: 503, json: { message: "Falha temporária" } }));
  await page.getByRole("button", { name: "Imprimir etiquetas desta entrada", exact: true }).click();
  const modal = page.getByRole("dialog");
  await expect(modal.getByRole("alert")).toContainText("Falha temporária");
  await expect(modal.getByRole("button", { name: "Imprimir todas as etiquetas", exact: true })).toBeDisabled();
  await page.unroute("**/api/notas-fiscais/1/etiquetas");
  await page.route("**/api/notas-fiscais/1/etiquetas", route => route.fulfill({ json: recebidos }));
  await modal.getByRole("button", { name: "Tentar novamente", exact: true }).click();
  await expect(modal.getByLabel("Etiquetas de Feijão", { exact: true })).toBeVisible();
  await expect(modal.getByRole("button", { name: "Imprimir todas as etiquetas", exact: true })).toBeEnabled();
  expect(estado.confirmacoes).toBe(0);
});
