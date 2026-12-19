export type PlataformaInstalacao = "ios" | "android" | "desktop";

interface EventoAntesInstalar extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform?: string }>;
}

let eventoInstalacao: EventoAntesInstalar | null = null;
let instaladoNestaSessao = false;
const ouvintes = new Set<() => void>();

function notificar() {
  for (const ouvinte of ouvintes) ouvinte();
}

if (typeof window !== "undefined") {
  window.addEventListener("beforeinstallprompt", (evento) => {
    // Guarda o convite nativo para disparar somente quando a pessoa pedir.
    evento.preventDefault();
    eventoInstalacao = evento as EventoAntesInstalar;
    notificar();
  });
  window.addEventListener("appinstalled", () => {
    eventoInstalacao = null;
    instaladoNestaSessao = true;
    notificar();
  });
}

export function assinarInstalacao(ouvinte: () => void) {
  ouvintes.add(ouvinte);
  return () => {
    ouvintes.delete(ouvinte);
  };
}

export function temPromptInstalacao() {
  return eventoInstalacao !== null;
}

export function estaInstaladoComoApp() {
  if (typeof window === "undefined") return false;
  if (instaladoNestaSessao) return true;
  const modoStandalone = window.matchMedia("(display-mode: standalone)").matches;
  const iosStandalone = (navigator as Navigator & { standalone?: boolean }).standalone === true;
  return modoStandalone || iosStandalone;
}

export function plataformaInstalacao(): PlataformaInstalacao {
  if (typeof navigator === "undefined") return "desktop";
  const agente = navigator.userAgent ?? "";
  const ipadOS = navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1;
  if (/iPad|iPhone|iPod/i.test(agente) || ipadOS) return "ios";
  if (/Android/i.test(agente)) return "android";
  return "desktop";
}

export async function solicitarInstalacao(): Promise<"accepted" | "dismissed" | null> {
  const evento = eventoInstalacao;
  if (!evento) return null;
  eventoInstalacao = null;
  try {
    await evento.prompt();
    const escolha = await evento.userChoice;
    const aceitou = escolha?.outcome === "accepted";
    if (aceitou) instaladoNestaSessao = true;
    return aceitou ? "accepted" : "dismissed";
  } catch {
    return null;
  } finally {
    notificar();
  }
}

export function registrarServiceWorker() {
  if (typeof window === "undefined" || !("serviceWorker" in navigator)) return;
  const registrar = () => {
    void navigator.serviceWorker.register("/sw.js").catch(() => {
      /* O site continua funcionando normalmente sem service worker. */
    });
  };
  if (document.readyState === "complete") registrar();
  else window.addEventListener("load", registrar, { once: true });
}
