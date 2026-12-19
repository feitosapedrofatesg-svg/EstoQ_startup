import { expect, test, type Page } from "@playwright/test";
import { preparar } from "./fixtures";

async function publico(page: Page) {
  await preparar(page);
  await page.route("**/api/auth/me", (route) => route.fulfill({ status: 401, json: {} }));
  await page.route("**/api/auth/google/configuracao", (route) =>
    route.fulfill({ json: { enabled: true } }),
  );
}

async function simularPrompt(
  page: Page,
  resultado: "accepted" | "dismissed" = "accepted",
) {
  await page.evaluate((escolha) => {
    const janela = window as typeof window & {
      __promptChamado?: boolean;
      __eventoCancelado?: boolean;
    };
    const evento = new Event("beforeinstallprompt", { cancelable: true });
    Object.defineProperties(evento, {
      prompt: {
        value: async () => {
          janela.__promptChamado = true;
        },
      },
      userChoice: {
        value: Promise.resolve({ outcome: escolha, platform: "web" }),
      },
    });
    const naoCancelado = window.dispatchEvent(evento);
    janela.__eventoCancelado = !naoCancelado;
  }, resultado);
}

test("site tem manifesto, ícones e service worker instaláveis", async ({ page }) => {
  await publico(page);
  await page.goto("/login");

  await expect(page.locator('link[rel="manifest"]')).toHaveAttribute(
    "href",
    "/manifest.webmanifest",
  );
  await expect(page.locator('link[rel="apple-touch-icon"]')).toHaveAttribute(
    "href",
    "/apple-touch-icon.png",
  );
  await expect(page.locator('meta[name="theme-color"]')).toHaveAttribute("content", /#/);

  const respostaManifesto = await page.request.get("/manifest.webmanifest");
  expect(respostaManifesto.ok()).toBe(true);
  expect(respostaManifesto.headers()["content-type"]).toContain("application/manifest+json");
  const manifesto = await respostaManifesto.json();
  expect(manifesto).toMatchObject({
    short_name: "estoQ",
    start_url: "/dashboard",
    scope: "/",
    display: "standalone",
  });
  const icones = manifesto.icons as { src: string; sizes: string; purpose: string }[];
  expect(icones).toEqual(
    expect.arrayContaining([
      expect.objectContaining({ sizes: "192x192", purpose: "any" }),
      expect.objectContaining({ sizes: "512x512", purpose: "any" }),
      expect.objectContaining({ sizes: "512x512", purpose: "maskable" }),
    ]),
  );
  const png = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  for (const icone of icones) {
    const [largura, altura] = icone.sizes.split("x").map(Number);
    const resposta = await page.request.get(icone.src);
    expect(resposta.ok(), icone.src).toBe(true);
    const bytes = await resposta.body();
    expect(bytes.subarray(0, 8).equals(png), icone.src).toBe(true);
    expect(bytes.readUInt32BE(16), icone.src).toBe(largura);
    expect(bytes.readUInt32BE(20), icone.src).toBe(altura);
  }
  const apple = await page.request.get("/apple-touch-icon.png");
  expect(apple.ok()).toBe(true);
  const bytesApple = await apple.body();
  expect(bytesApple.subarray(0, 8).equals(png)).toBe(true);
  expect(bytesApple.readUInt32BE(16)).toBe(180);
  expect(bytesApple.readUInt32BE(20)).toBe(180);

  const respostaSw = await page.request.get("/sw.js");
  expect(respostaSw.ok()).toBe(true);
  expect(respostaSw.headers()["content-type"]).toContain("javascript");

  const registro = await page.evaluate(async () => {
    if (!("serviceWorker" in navigator)) return null;
    const pronto = await Promise.race([
      navigator.serviceWorker.ready,
      new Promise<null>((resolve) => setTimeout(() => resolve(null), 8000)),
    ]);
    if (!pronto) return null;
    return {
      escopo: pronto.scope,
      script: pronto.active?.scriptURL ?? "",
    };
  });
  expect(registro).not.toBeNull();
  expect(registro!.escopo).toBe(new URL("/", page.url()).href);
  expect(registro!.script).toContain("/sw.js");

  const cdp = await page.context().newCDPSession(page);
  const { installabilityErrors } = (await cdp.send(
    "Page.getInstallabilityErrors",
  )) as { installabilityErrors: { errorId: string }[] };
  expect(
    installabilityErrors
      .map((erro) => erro.errorId)
      .filter((id) => id !== "in-incognito"),
  ).toEqual([]);
});

for (const largura of [320, 390, 768, 1440]) {
  test(`atalho fica visível no site e nas configurações em ${largura}px`, async ({ page }) => {
    await page.setViewportSize({ width: largura, height: 900 });
    await publico(page);
    await page.goto("/");

    const cabecalho = page.locator(".public-page__header");
    const botaoHeader = cabecalho.getByRole("button", {
      name: "Baixar atalho",
      exact: true,
    });
    await expect(botaoHeader).toBeVisible();
    const caixaHeader = (await botaoHeader.boundingBox())!;
    expect(caixaHeader.height).toBeGreaterThanOrEqual(largura <= 720 ? 44 : 42);
    expect(caixaHeader.width).toBeGreaterThanOrEqual(44);
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth - innerWidth),
    ).toBeLessThanOrEqual(1);

    const botaoRodape = page
      .getByRole("contentinfo")
      .getByRole("button", { name: "Baixar atalho", exact: true });
    await expect(botaoRodape).toBeVisible();
    expect((await botaoRodape.boundingBox())!.height).toBeGreaterThanOrEqual(44);

    await botaoHeader.click();
    const dialogo = page.getByRole("dialog", { name: "Instalar o estoQ" });
    await expect(dialogo).toBeVisible();
    await expect(dialogo).toContainText("No computador (Chrome ou Edge):");
    await expect(dialogo).toContainText("O atalho abre o estoQ em uma janela própria.");
    expect(
      await dialogo.evaluate((el) => el.scrollWidth <= el.clientWidth + 1),
    ).toBe(true);
    await dialogo.getByRole("button", { name: "Fechar", exact: true }).click();
    await expect(dialogo).toHaveCount(0);
    await expect(botaoHeader).toBeFocused();
  });
}

for (const [nome, agente, plataforma, titulo, passo] of [
  [
    "iPhone",
    "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1",
    "iPhone",
    "No iPhone ou iPad (Safari):",
    "Adicionar à Tela de Início",
  ],
  [
    "Android",
    "Mozilla/5.0 (Linux; Android 15; Pixel 9) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Mobile Safari/537.36",
    "Linux armv8l",
    "No Android (Chrome):",
    "Instalar app",
  ],
] as const) {
  test(`login mostra instruções de instalação para ${nome}`, async ({ page }) => {
    await page.addInitScript(
      ([agenteNavegador, plataformaNavegador]) => {
        Object.defineProperty(navigator, "userAgent", {
          get: () => agenteNavegador,
        });
        Object.defineProperty(navigator, "platform", {
          get: () => plataformaNavegador,
        });
      },
      [agente, plataforma],
    );
    await page.setViewportSize({ width: 340, height: 900 });
    await publico(page);
    await page.goto("/login");

    const instalar = page.locator(".public-links__instalar");
    await expect(instalar).toBeVisible();
    expect((await instalar.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await instalar.click();

    const dialogo = page.getByRole("dialog", { name: "Instalar o estoQ" });
    await expect(dialogo).toBeVisible();
    await expect(dialogo).toContainText(titulo);
    await expect(dialogo).toContainText(passo);
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth - innerWidth),
    ).toBeLessThanOrEqual(1);
  });
}

test("configurações baixa o atalho, mostra passos e usa o convite nativo", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 900 });
  await preparar(page, "ADMIN");
  await page.goto("/estoque");
  await page.getByRole("button", { name: "Configurações", exact: true }).click();

  const modal = page.getByRole("dialog", { name: "Configurações" });
  const painel = modal.locator(".config-app");
  await expect(painel.getByText("Atalho do estoQ", { exact: true })).toBeVisible();
  await expect(
    painel.getByText("Abra o estoQ como aplicativo no celular ou no PC.", { exact: true }),
  ).toBeVisible();
  const botao = painel.getByRole("button", { name: "Baixar atalho", exact: true });
  await expect(botao).toBeVisible();
  expect((await botao.boundingBox())!.height).toBeGreaterThanOrEqual(44);

  await botao.click();
  await expect(botao).toHaveAttribute("aria-expanded", "true");
  const regiao = painel.getByRole("region", { name: "Instalar o estoQ" });
  await expect(regiao).toBeVisible();
  await expect(regiao).toContainText("No computador (Chrome ou Edge):");
  expect(
    await modal.evaluate((el) => el.scrollWidth <= el.clientWidth + 1),
  ).toBe(true);

  await botao.click();
  await expect(botao).toHaveAttribute("aria-expanded", "false");
  await expect(regiao).toHaveCount(0);

  await simularPrompt(page);
  expect(await page.evaluate(() => (window as any).__eventoCancelado)).toBe(true);
  await botao.click();
  await expect
    .poll(() => page.evaluate(() => (window as any).__promptChamado))
    .toBe(true);
  await expect(painel.getByRole("status")).toContainText("Aplicativo instalado");
  await expect(
    painel.getByRole("button", { name: "Baixar atalho", exact: true }),
  ).toHaveCount(0);

  await page.keyboard.press("Escape");
  await expect(modal).toHaveCount(0);
});

test("convite nativo no site instala e atualiza o atalho em todas as áreas", async ({ page }) => {
  await publico(page);
  await page.goto("/");
  await expect(page.locator(".public-page__header")).toBeVisible();

  await simularPrompt(page);
  expect(await page.evaluate(() => (window as any).__eventoCancelado)).toBe(true);
  await page
    .locator(".public-page__header")
    .getByRole("button", { name: "Baixar atalho", exact: true })
    .click();
  await expect
    .poll(() => page.evaluate(() => (window as any).__promptChamado))
    .toBe(true);

  await expect(
    page.locator(".public-page__header").getByRole("status"),
  ).toContainText("Aplicativo instalado");
  await expect(
    page.locator(".public-page__footer").getByRole("status"),
  ).toContainText("Aplicativo instalado");
  await expect(page.getByRole("dialog", { name: "Instalar o estoQ" })).toHaveCount(0);
});

test("evento appinstalled troca o botão pelo estado instalado", async ({ page }) => {
  await publico(page);
  await page.goto("/login");
  await expect(
    page.locator(".public-links__instalar"),
  ).toBeVisible();
  await expect(page.locator(".public-links__instalar")).toContainText(
    "Baixar atalho",
  );

  await page.evaluate(() => window.dispatchEvent(new Event("appinstalled")));
  await expect(page.locator(".public-links").getByRole("status")).toContainText(
    "Aplicativo instalado",
  );
  await expect(
    page.locator(".public-links").getByRole("button", {
      name: "Baixar atalho",
      exact: true,
    }),
  ).toHaveCount(0);
});
