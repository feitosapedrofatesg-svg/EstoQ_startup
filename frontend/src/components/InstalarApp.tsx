import { traduzir } from "../lib/i18n";
import { useEffect, useId, useState, type ReactNode } from "react";
import { Icon, type IconName } from "./Icon";
import { Button, Modal } from "./UI";
import {
  assinarInstalacao,
  estaInstaladoComoApp,
  plataformaInstalacao,
  solicitarInstalacao,
  temPromptInstalacao,
  type PlataformaInstalacao,
} from "../lib/pwa";

function useInstalacao() {
  const [promptDisponivel, setPromptDisponivel] = useState(temPromptInstalacao);
  const [instalado, setInstalado] = useState(estaInstaladoComoApp);

  useEffect(() => {
    const atualizar = () => {
      setPromptDisponivel(temPromptInstalacao());
      setInstalado(estaInstaladoComoApp());
    };
    const cancelarAssinatura = assinarInstalacao(atualizar);
    const modoApp = window.matchMedia("(display-mode: standalone)");
    const aoMudarModo = () => atualizar();
    modoApp.addEventListener?.("change", aoMudarModo);
    atualizar();
    return () => {
      cancelarAssinatura();
      modoApp.removeEventListener?.("change", aoMudarModo);
    };
  }, []);

  return { promptDisponivel, instalado, plataforma: plataformaInstalacao() };
}

function InstrucoesInstalacao({
  plataforma,
  id,
}: {
  plataforma: PlataformaInstalacao;
  id?: string;
}) {
  const configuracao: { titulo: string; icone: IconName; passos: string[] } =
    plataforma === "ios"
      ? {
          titulo: "No iPhone ou iPad (Safari):",
          icone: "smartphone",
          passos: [
            "Toque em Compartilhar (o ícone com uma seta para cima).",
            "Escolha “Adicionar à Tela de Início”.",
            "Confirme em “Adicionar”.",
          ],
        }
      : plataforma === "android"
        ? {
            titulo: "No Android (Chrome):",
            icone: "smartphone",
            passos: [
              "Abra o menu ⋮ (três pontos).",
              "Toque em “Instalar app” ou “Adicionar à tela inicial”.",
              "Confirme em “Instalar”.",
            ],
          }
        : {
            titulo: "No computador (Chrome ou Edge):",
            icone: "monitor",
            passos: [
              "Clique no ícone de instalação na barra de endereços ou abra o menu ⋮.",
              "Escolha “Instalar estoQ” ou “Instalar aplicativo”.",
              "Confirme em “Instalar”.",
            ],
          };

  return (
    <div
      className="instalar-app__instrucoes"
      id={id}
      role="region"
      aria-label={traduzir("Instalar o estoQ")}
    >
      <p className="instalar-app__instrucoes-titulo">
        <Icon name={configuracao.icone} size={18} />
        <span>{traduzir(configuracao.titulo)}</span>
      </p>
      <ol className="instalar-app__passos">
        {configuracao.passos.map((passo) => (
          <li key={passo}>{traduzir(passo)}</li>
        ))}
      </ol>
      <p className="instalar-app__nota">
        {traduzir(
          "O atalho abre o estoQ em uma janela própria. Seu acesso e seus dados continuam os mesmos.",
        )}
      </p>
    </div>
  );
}

export function BotaoInstalarApp({
  variant = "outline",
  size = "md",
  block,
  className = "",
  children,
  inline = false,
}: {
  variant?: "accent" | "ink" | "danger" | "good" | "outline" | "ghost" | "link";
  size?: "md" | "sm" | "lg";
  block?: boolean;
  className?: string;
  children?: ReactNode;
  inline?: boolean;
}) {
  const { promptDisponivel, instalado, plataforma } = useInstalacao();
  const [instrucoesAberto, setInstrucoesAberto] = useState(false);
  const idInstrucoes = useId();

  if (instalado) {
    return (
      <span className={`instalar-app__estado ${className}`} role="status">
        <Icon name="check-circle" size={18} />
        <span>{traduzir("Aplicativo instalado")}</span>
      </span>
    );
  }

  const clicar = async () => {
    if (promptDisponivel) {
      const resultado = await solicitarInstalacao();
      if (resultado === "accepted") setInstrucoesAberto(false);
      if (resultado === null) setInstrucoesAberto(true);
      return;
    }
    setInstrucoesAberto((aberto) => (inline ? !aberto : true));
  };

  return (
    <>
      <Button
        type="button"
        variant={variant}
        size={size}
        block={block}
        className={`instalar-app__btn ${className}`}
        icon="download"
        aria-label={children === undefined ? traduzir("Baixar atalho") : undefined}
        title={children === undefined ? traduzir("Baixar atalho") : undefined}
        onClick={() => void clicar()}
        aria-expanded={inline ? instrucoesAberto : undefined}
        aria-controls={inline ? idInstrucoes : undefined}
        aria-haspopup={inline ? undefined : "dialog"}
      >
        <span className="instalar-app__rotulo">
          {children ?? traduzir("Baixar atalho")}
        </span>
      </Button>
      {inline && instrucoesAberto && (
        <InstrucoesInstalacao plataforma={plataforma} id={idInstrucoes} />
      )}
      {!inline && (
        <Modal
          open={instrucoesAberto}
          onClose={() => setInstrucoesAberto(false)}
          title={traduzir("Instalar o estoQ")}
          width="sm"
          footer={
            <Button variant="outline" onClick={() => setInstrucoesAberto(false)}>
              {traduzir("Fechar")}
            </Button>
          }
        >
          <InstrucoesInstalacao plataforma={plataforma} />
        </Modal>
      )}
    </>
  );
}
