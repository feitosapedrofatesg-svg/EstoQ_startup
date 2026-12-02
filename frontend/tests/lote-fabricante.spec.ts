import { test, expect } from "@playwright/test";
import { preparar } from "./fixtures";

for (const largura of [390, 768, 1440]) {
  test(`quantidade e unidade ficam alinhadas na entrada em ${largura}px`, async ({ page }, testInfo) => {
    await page.setViewportSize({ width: largura, height: 1000 });
    await preparar(page);
    await page.route("**/api/produtos/1", route => route.fulfill({ json: { id: 1, nome: "Arroz", unidadeMedida: "KG" } }));
    await page.goto("/movimentacoes?produto=1");
    await page.getByRole("button", { name: "Registrar entrada", exact: true }).click();
    const modal = page.getByRole("dialog", { name: "Registrar entrada", exact: true });
    for (const fonte of [100, 125]) {
      await page.evaluate(tamanho => { document.documentElement.style.fontSize = `${tamanho}%`; }, fonte);
      for (const modo of ["direta", "embalagem"]) {
        await modal.getByLabel("Como informar a compra").selectOption(modo);
        await page.evaluate(() => document.fonts.ready);
        const pares = [[modo === "direta" ? "Quantidade" : "Quantidade de embalagens", "Unidade da compra"]];
        if (modo === "embalagem") pares.push(["Conteúdo de cada embalagem", "Unidade do conteúdo"]);
        for (const [quantidade, unidade] of pares) {
          // Leia os dois campos no mesmo quadro: o diálogo pode estar animando.
          const campoUnidade = await modal.getByLabel(unidade, { exact: true }).elementHandle();
          const [numero, seletor] = await modal.getByRole("textbox", { name: quantidade, exact: true }).evaluate(
            (campo, outro) => [campo.getBoundingClientRect().toJSON(), outro!.getBoundingClientRect().toJSON()], campoUnidade);
          expect(Math.abs(numero!.height - seletor!.height)).toBeLessThanOrEqual(1);
          if (largura > 720) expect(Math.abs(numero!.y - seletor!.y)).toBeLessThanOrEqual(1);
          else {
            expect(seletor!.y).toBeGreaterThan(numero!.y + numero!.height);
            expect(Math.abs(numero!.x - seletor!.x)).toBeLessThanOrEqual(1);
            expect(Math.abs(numero!.width - seletor!.width)).toBeLessThanOrEqual(1);
          }
        }
        expect(await modal.evaluate(el => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(1);
        await modal.screenshot({ path: testInfo.outputPath(`entrada-${modo}-fonte-${fonte}.png`) });
      }
    }
  });
}

test("entrada manual preserva o número opcional do fabricante", async ({ page }) => {
  await preparar(page);
  const envios: Record<string, unknown>[] = [];
  await page.route("**/api/produtos/1", route => route.fulfill({ json: { id: 1, nome: "Arroz", unidadeMedida: "KG" } }));
  await page.route("**/api/entradas", route => {
    envios.push(route.request().postDataJSON());
    return route.fulfill({ json: {produtoId:1,saldoAtual:2,movimentacoes:[{id:1,loteId:1}]} });
  });
  await page.goto("/movimentacoes?produto=1");
  await page.getByRole("button", { name: "Registrar entrada", exact: true }).click();
  const modal = page.getByRole("dialog",{name:"Registrar entrada",exact:true});
  await modal.getByRole("textbox", { name: "Quantidade", exact: true }).fill("2");
  await modal.locator("#ent-valor").fill("20");
  await modal.getByRole("textbox", { name: "Lote do fabricante (opcional)" }).fill(" FAB-123 ");
  await expect(modal.locator("#entrada-lote-fabricante")).toHaveAttribute("maxlength", "50");
  await modal.getByRole("button", { name: "Registrar entrada", exact: true }).click();
  await expect(modal).toHaveCount(0);
  await expect(page.getByRole("dialog",{name:"Imprimir etiqueta",exact:true})).toBeVisible();
  expect(envios[0]).toMatchObject({ produtoId: 1, quantidade: 2, valorTotalPago: 20, loteFabricante: "FAB-123" });
});

test("entrada por embalagem envia duas embalagens de 5kg e mostra 10kg", async ({ page }) => {
  await preparar(page);
  await page.route("**/api/produtos/1", route => route.fulfill({ json: { id: 1, nome: "Arroz", unidadeMedida: "KG" } }));
  let envio: any;
  await page.route("**/api/entradas", route => { envio = route.request().postDataJSON(); return route.fulfill({ json: {produtoId:1,saldoAtual:2,movimentacoes:[{id:1,loteId:1}]} }); });
  await page.goto("/movimentacoes?produto=1");
  await page.getByRole("button", { name: "Registrar entrada", exact: true }).click();
  const modal = page.getByRole("dialog",{name:"Registrar entrada",exact:true});
  await modal.getByLabel("Como informar a compra").selectOption("embalagem");
  await modal.getByRole("textbox", { name: "Quantidade de embalagens", exact: true }).fill("2");
  await modal.locator("#ent-valor").fill("60");
  await modal.getByRole("button", { name: "Registrar entrada", exact: true }).click();
  await expect(modal.getByRole("alert")).toContainText("conteúdo");
  await modal.getByRole("textbox", { name: "Conteúdo de cada embalagem", exact: true }).fill("5");
  await expect(modal.getByText("Entrada: 10 KG", { exact: true })).toBeVisible();
  await modal.getByRole("button", { name: "Registrar entrada", exact: true }).click();
  await expect(modal).toHaveCount(0);
  await expect(page.getByRole("dialog",{name:"Imprimir etiqueta",exact:true})).toBeVisible();
  expect(envio).toMatchObject({ quantidade: 2, unidadeCompra: "UN", conteudoEmbalagem: 5, unidadeConteudo: "KG", valorTotalPago: 60 });
});
