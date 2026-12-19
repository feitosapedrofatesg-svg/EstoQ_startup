import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Icon } from "./Icon";
import { t } from "../lib/i18n";

export type DirecaoColuna = "asc" | "desc";
export interface OpcoesColuna {
  direcao?: DirecaoColuna;
  ordenar?: (direcao: DirecaoColuna) => void;
  crescente?: string;
  decrescente?: string;
  filtro?: {
    valor: string;
    alterar: (valor: string) => void;
    opcoes: { valor: string; nome: string }[];
    carregando?: boolean;
    erro?: string | null;
    tentarNovamente?: () => void;
  };
}

export function MenuColuna({ nome, opcoes }: { nome: string; opcoes: OpcoesColuna }) {
  const [aberto, setAberto] = useState(false);
  const [busca, setBusca] = useState("");
  const [posicao, setPosicao] = useState({ top: 0, left: 0 });
  const botao = useRef<HTMLButtonElement>(null);
  const painel = useRef<HTMLDivElement>(null);
  const id = useId();
  const filtro = opcoes.filtro;
  const filtrando = !!filtro?.valor;
  const fechar = () => { setAberto(false); requestAnimationFrame(() => botao.current?.focus()); };

  useLayoutEffect(() => {
    if (!aberto) return;
    const posicionar = () => {
      const origem = botao.current?.getBoundingClientRect();
      const destino = painel.current?.getBoundingClientRect();
      if (!origem || !destino) return;
      const abaixo = origem.bottom + 6;
      const top = abaixo + destino.height > innerHeight - 12 ? Math.max(12, origem.top - destino.height - 6) : abaixo;
      setPosicao({ top, left: Math.max(12, Math.min(origem.left, innerWidth - destino.width - 12)) });
    };
    posicionar();
    const observador = new ResizeObserver(posicionar);
    if (painel.current) observador.observe(painel.current);
    window.addEventListener("resize", posicionar);
    window.addEventListener("scroll", posicionar, true);
    painel.current?.querySelector<HTMLElement>("input, button")?.focus();
    return () => { observador.disconnect(); window.removeEventListener("resize", posicionar); window.removeEventListener("scroll", posicionar, true); };
  }, [aberto]);

  useEffect(() => {
    if (!aberto) return;
    const fora = (evento: Event) => {
      const alvo = evento.target as Node;
      if (!painel.current?.contains(alvo) && !botao.current?.contains(alvo)) setAberto(false);
    };
    const teclado = (evento: KeyboardEvent) => {
      if (evento.key === "Escape") { evento.preventDefault(); evento.stopPropagation(); fechar(); }
    };
    document.addEventListener("pointerdown", fora);
    document.addEventListener("focusin", fora);
    document.addEventListener("keydown", teclado);
    return () => { document.removeEventListener("pointerdown", fora); document.removeEventListener("focusin", fora); document.removeEventListener("keydown", teclado); };
  }, [aberto]);

  const normalizar = (valor: string) => valor.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLocaleLowerCase();
  const visiveis = filtro?.opcoes.filter(opcao => !opcao.valor || normalizar(opcao.nome).includes(normalizar(busca))) ?? [];
  return <>
    <button type="button" ref={botao} className={`coluna-menu__botao ${opcoes.direcao ? "coluna-menu__botao--ordenado" : ""} ${filtrando ? "coluna-menu__botao--filtrado" : ""}`}
      aria-label={t("Opções da coluna {0}", { 0: nome })} aria-haspopup="dialog" aria-expanded={aberto} aria-controls={aberto ? id : undefined}
      onClick={() => { setBusca(""); setAberto(valor => !valor); }} onKeyDown={e => { if (e.key === "ArrowDown") { e.preventDefault(); setAberto(true); } }}>
      <span className="coluna-menu__nome">{nome}</span>
      {(opcoes.direcao || filtrando) && (
        <span className="coluna-menu__estado">
          {opcoes.direcao && <span aria-hidden="true">{opcoes.direcao === "asc" ? "↑" : "↓"}</span>}
          {filtrando && <span className="coluna-menu__indicador" aria-label={t("Filtro aplicado")} />}
        </span>
      )}
      <Icon name="chevron-down" size={14} />
    </button>
    {aberto && createPortal(<div ref={painel} id={id} className="coluna-menu__painel" role="dialog" aria-label={t("Opções da coluna {0}", { 0: nome })} style={posicao}>
      <strong className="coluna-menu__titulo">{nome}</strong>
      {opcoes.ordenar && <div className="coluna-menu__ordenacao" role="group" aria-label={t("Ordenação")}>
        {(["asc", "desc"] as const).map(direcao => <button type="button" key={direcao} className="coluna-menu__opcao" aria-pressed={opcoes.direcao === direcao}
          onClick={() => { opcoes.ordenar?.(direcao); fechar(); }}>
          <span aria-hidden="true">{direcao === "asc" ? "↑" : "↓"}</span>
          <span>{t(direcao === "asc" ? opcoes.crescente ?? "Ordenar de A a Z" : opcoes.decrescente ?? "Ordenar de Z a A")}</span>
        </button>)}
      </div>}
      {filtro && <div className="coluna-menu__filtros">
        <input className="input" type="search" value={busca} onChange={e => setBusca(e.target.value)}
          aria-label={t("Buscar opções de {0}", { 0: nome })} placeholder={t("Buscar opção…")} />
        {filtro.carregando && <p className="muted" role="status">{t("Carregando…")}</p>}
        {filtro.erro && <div role="alert"><p>{filtro.erro}</p><button type="button" className="coluna-menu__opcao" onClick={filtro.tentarNovamente}>{t("Tentar novamente")}</button></div>}
        <div className="coluna-menu__lista" role="group" aria-label={t("Filtrar por {0}", { 0: nome })}>
          {visiveis.map(opcao => <button type="button" key={opcao.valor} className="coluna-menu__opcao" aria-pressed={filtro.valor === opcao.valor}
            onClick={() => { filtro.alterar(opcao.valor); fechar(); }}>
            <span className="coluna-menu__check" aria-hidden="true">{filtro.valor === opcao.valor && <Icon name="check" size={16} />}</span>
            <span>{opcao.nome}</span>
          </button>)}
          {!visiveis.length && !filtro.carregando && <p className="muted">{t("Nenhuma opção encontrada")}</p>}
        </div>
      </div>}
    </div>, document.body)}
  </>;
}
