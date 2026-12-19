/* Service worker mínimo do estoQ.
   Permite instalar o site como aplicativo sem guardar respostas da API,
   do login ou do estoque em cache. Os dados continuam sempre vindo da rede. */
self.addEventListener("install", () => {
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const nomes = await caches.keys();
      await Promise.all(
        nomes
          .filter((nome) => nome.startsWith("estoq-app-"))
          .map((nome) => caches.delete(nome)),
      );
      await self.clients.claim();
    })(),
  );
});

self.addEventListener("fetch", () => {
  // Sem respondWith: o navegador segue o fluxo normal da rede e nada fica
  // armazenado em cache para evitar estoque ou sessão desatualizados.
});
