/**
 * Teste de sistema (fim a fim) do EstoQ.
 *
 * Diferente da pasta tests/, aqui NADA é simulado: o navegador conversa com o
 * servidor Spring Boot real (porta 8083), que grava no PostgreSQL do
 * docker-compose. O teste percorre o fluxo completo de um restaurante novo:
 *
 *   cadastro → login → produto → entrada de lote → consumo → desperdício
 *   → balanço físico com ajuste → relatório de CMV
 *
 * Números usados (conferidos no fim pelo CMV):
 *   entrada  10 kg por R$ 50,00  (R$ 5,00/kg)
 *   consumo   2 kg
 *   perda     1 kg (deterioração)            saldo esperado: 7 kg
 *   balanço   contagem física de 6,5 kg      ajuste: -0,5 kg
 *   CMV = estoque inicial 0 + compras 50,00 - estoque final (6,5 × 5,00 = 32,50) = R$ 17,50
 *
 * Como rodar: veja documentacao/pi/testes/PLANO_DE_TESTES.md (seção "Teste de sistema").
 */
import { test, expect, type Page } from "@playwright/test";

const sufixo = Date.now().toString(36);
const restaurante = `Restaurante E2E ${sufixo}`;
const email = `e2e.${sufixo}@teste.estoq.local`;
const senha = "E2e@Teste12345";
const produto = `Arroz E2E ${sufixo}`;

/** Data local (AAAA-MM-DD) daqui a N dias, no mesmo fuso do sistema. */
function dataDaqui(dias: number) {
  const d = new Date();
  d.setDate(d.getDate() + dias);
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

/** Cada etapa espera o elemento ou a resposta da API que precisa usar. */
async function irPara(page: Page, rota: string) {
  await page.goto(rota, { waitUntil: "domcontentloaded" });
}

test.describe.configure({ mode: "serial" });

test("fluxo completo de um restaurante novo, do cadastro ao CMV", async ({ page }) => {
  test.setTimeout(180_000);

  // 1. Cadastro do restaurante (autocadastro, o responsável vira ADMIN)
  await test.step("cadastro do restaurante", async () => {
    await irPara(page, "/registro");
    await page.locator("#reg-loja").fill(restaurante);
    await page.locator("#reg-nome").fill("Responsável E2E");
    await page.locator("#reg-email").fill(email);
    await page.locator("#reg-senha").fill(senha);
    await page.locator("#reg-confirmar-senha").fill(senha);
    await page.getByRole("checkbox", { name: "Li e aceito os Termos de Uso.", exact: true }).check();
    await page.getByRole("checkbox", { name: "Li e estou ciente da Política de Privacidade.", exact: true }).check();
    const resposta = page.waitForResponse(r => r.url().endsWith("/api/registro") && r.request().method() === "POST");
    await page.getByRole("button", { name: "Criar conta", exact: true }).click();
    expect((await resposta).ok(), "o servidor deve aceitar o cadastro").toBeTruthy();
    await expect(page).toHaveURL(/\/login/);
  });

  // 2. Login com a conta recém-criada
  await test.step("login", async () => {
    await page.locator("#login-email").fill(email);
    await page.locator("#login-senha").fill(senha);
    await page.getByRole("button", { name: "Entrar", exact: true }).click();
    await expect(page).toHaveURL(/\/dashboard/);
  });

  // 3. Cadastro do produto no catálogo (categoria padrão "Grãos", unidade KG)
  let produtoId = 0;
  await test.step("cadastro do produto", async () => {
    await irPara(page, "/catalogo");
    await page.getByRole("button", { name: "Novo produto", exact: true }).click();
    const modal = page.getByRole("dialog");
    await modal.getByRole("textbox", { name: "Nome", exact: true }).fill(produto);
    await modal.getByRole("button", { name: "Escolha a categoria…", exact: true }).click();
    await modal.getByRole("option", { name: /^Grãos(?: |$)/ }).click();
    const unidade = modal.getByRole("combobox");
    if (await unidade.isEnabled()) await unidade.selectOption("KG");
    const criado = page.waitForResponse(r => r.url().endsWith("/api/produtos") && r.request().method() === "POST");
    await modal.getByRole("button", { name: "Salvar produto", exact: true }).click();
    const resposta = await criado;
    expect(resposta.ok()).toBeTruthy();
    produtoId = (await resposta.json()).id;
    expect(produtoId).toBeGreaterThan(0);
    await expect(modal).not.toBeVisible();
  });

  // 4. Entrada de mercadoria: gera um lote com validade e custo
  await test.step("entrada de 10 kg por R$ 50,00", async () => {
    await irPara(page, `/movimentacoes?produto=${produtoId}`);
    await page.getByRole("button", { name: "Registrar entrada", exact: true }).click();
    const modal = page.getByRole("dialog", { name: "Registrar entrada", exact: true });
    await modal.getByRole("textbox", { name: "Quantidade", exact: true }).fill("10");
    await modal.locator("#ent-valor").fill("50");
    await modal.locator("#ent-validade").fill(dataDaqui(30));
    const entrada = page.waitForResponse(r => r.url().endsWith("/api/entradas") && r.request().method() === "POST");
    await modal.getByRole("button", { name: "Registrar entrada", exact: true }).click();
    expect((await entrada).ok()).toBeTruthy();
    const etiqueta = page.getByRole("dialog", { name: "Imprimir etiqueta", exact: true });
    await expect(etiqueta).toBeVisible();
    await etiqueta.getByRole("button", { name: "Fechar", exact: true }).first().click();
  });

  // 5. Consumo pela cozinha: 2 kg com os atalhos de +1 kg
  await test.step("consumo de 2 kg", async () => {
    await irPara(page, "/consumo");
    const cartao = page.getByRole("region", { name: produto, exact: true });
    await expect(cartao).toBeVisible();
    await cartao.getByRole("button", { name: "+1 kg", exact: true }).click();
    await cartao.getByRole("button", { name: "+1 kg", exact: true }).click();
    await expect(cartao.getByRole("button", { name: `Quantidade de ${produto}`, exact: true })).toHaveText("2 kg");
    await page.getByRole("button", { name: "Registrar consumo de 1 item", exact: true }).click();
    const conferencia = page.getByRole("dialog", { name: "Conferir itens do consumo" });
    await expect(conferencia.getByText(produto, { exact: true })).toBeVisible();
    const consumo = page.waitForResponse(r => r.url().includes("/api/consumos") && r.request().method() === "POST");
    await conferencia.getByRole("button", { name: "Confirmar consumo", exact: true }).click();
    expect((await consumo).ok()).toBeTruthy();
    await expect(conferencia).toHaveCount(0);
  });

  // 6. Desperdício: 1 kg por deterioração
  await test.step("desperdício de 1 kg", async () => {
    await irPara(page, `/desperdicio?produto=${produtoId}`);
    await expect(page.getByRole("status").filter({ hasText: "Saldo disponível:" })).toContainText("8 kg");
    await page.getByRole("textbox", { name: "Quantidade descartada", exact: true }).fill("1");
    await page.getByRole("combobox", { name: "Motivo", exact: true }).selectOption("DETERIORACAO");
    const perda = page.waitForResponse(r => r.url().endsWith("/api/desperdicios") && r.request().method() === "POST");
    await page.getByRole("button", { name: "Registrar desperdício", exact: true }).click();
    expect((await perda).ok()).toBeTruthy();
    await expect(page.getByText("Desperdício registrado e estoque atualizado")).toBeVisible();
  });

  // 7. Balanço físico geral: sistema 7 kg, contagem 6,5 kg, ajuste de -0,5 kg
  await test.step("balanço com diferença e ajuste", async () => {
    await irPara(page, "/balanco");
    await page.getByRole("button", { name: "Novo balanço", exact: true }).first().click();
    const novo = page.getByRole("dialog", { name: "Novo balanço" });
    await novo.locator("#bal-tipo").selectOption("GERAL");
    await novo.getByRole("button", { name: "Criar balanço", exact: true }).click();
    await expect(novo).toHaveCount(0);

    await page.getByRole("button", { name: "Iniciar contagem", exact: true }).first().click();
    const maximizar = page.getByRole("button", { name: /^Maximizar balanço #/ }).first();
    if (await maximizar.isVisible()) await maximizar.click();

    const campo = page.getByLabel(`Contagem de ${produto}`, { exact: true });
    await expect(campo).toBeVisible();
    await campo.fill("6,5");
    const linha = page.getByRole("row").filter({ has: campo });
    await expect(linha.getByText("-0,5 kg")).toBeVisible();
    // "OK" antes do CR-009; "Confirmar item <produto>" depois dele
    await linha.getByRole("button", { name: new RegExp(`^(OK|Confirmar item ${produto})$`) }).click();
    await expect(page.getByText("Contagem salva").first()).toBeVisible();

    const confirmar = page.waitForResponse(r => /\/api\/balancos\/\d+\/(confirmar|concluir)/.test(r.url()));
    await page.getByRole("button", { name: "Confirmar balanço", exact: true }).click();
    expect((await confirmar).ok()).toBeTruthy();
    const ajustes = page.waitForResponse(r => /\/api\/balancos\/\d+\/gerar-ajustes/.test(r.url()));
    await page.getByRole("button", { name: "Gerar ajustes de estoque", exact: true }).click();
    expect((await ajustes).ok()).toBeTruthy();
  });

  // 8. Estoque final e CMV do período
  await test.step("estoque final e CMV", async () => {
    await irPara(page, "/estoque");
    const linha = page.getByRole("row").filter({
      has: page.getByRole("cell", { name: produto, exact: true }),
    });
    await expect(linha.getByRole("cell", { name: /^6,5\s*kg$/i })).toBeVisible();

    await irPara(page, `/relatorios?inicio=${dataDaqui(0)}&fim=${dataDaqui(0)}`);
    await expect(page.getByRole("heading", { name: "Relatórios e CMV", exact: true })).toBeVisible();
    // Período = hoje; o CMV deve ser 0 + 50,00 - 32,50 = 17,50
    const cmv = page.getByRole("row", { name: /^CMV do período / });
    await expect(cmv.getByRole("cell", { name: /^R\$\s*17,50$/ })).toBeVisible();
    const compras = page.getByRole("row", { name: /^\+ Compras no período / });
    await expect(compras.getByRole("cell", { name: /^R\$\s*50,00$/ })).toBeVisible();
  });
});
