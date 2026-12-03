import { defineConfig, devices } from "@playwright/test";

/**
 * Configuração do teste de sistema (fim a fim).
 * Pré-requisitos: PostgreSQL do docker-compose e servidor Spring Boot (perfil dev, porta 8083) no ar.
 * O Vite repassa /api para http://localhost:8083 (ver vite.config.ts).
 */
const porta = process.env.E2E_PORT ?? "5173";
const baseURL = process.env.E2E_BASE_URL ?? `http://localhost:${porta}`;
const destino = new URL(baseURL);
const origemPermitida = ["localhost", "127.0.0.1"].includes(destino.hostname)
  || destino.origin === "https://estoq-homologacao.vercel.app";
if (!origemPermitida) {
  throw new Error("O teste cria dados e só pode rodar no ambiente local ou em homologação.");
}

export default defineConfig({
  testDir: "./e2e",
  timeout: 180_000,
  expect: { timeout: 15_000 },
  fullyParallel: false,
  workers: 1,
  retries: 0,
  reporter: [["list"], ["html", {
    outputFolder: process.env.E2E_REPORT_DIR ?? "playwright-report-e2e",
    open: "never",
  }]],
  use: {
    baseURL,
    actionTimeout: 15_000,
    navigationTimeout: 30_000,
    launchOptions: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE
      ? { executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE }
      : {},
    trace: "on",
    screenshot: "on",
    video: "retain-on-failure",
    viewport: { width: 1440, height: 900 },
  },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"], viewport: { width: 1440, height: 900 } } }],
  webServer: process.env.E2E_BASE_URL ? undefined : {
    command: `npm run dev -- --host localhost --port ${porta} --strictPort`,
    url: `http://localhost:${porta}`,
    reuseExistingServer: true,
  },
});
