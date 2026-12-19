import { traduzir } from "../../lib/i18n";
import { useId, useState, type ReactNode } from "react";
import { Icon } from "../Icon";



import { rotularLinhas } from "../../responsividade/celular/TabelaResponsiva";
import { MenuColuna, type OpcoesColuna } from "../MenuColuna";





export function DataTable({
  headers,
  children,
  caption,
  opcoesColunas,
}: {
  headers: ReactNode[];
  children: ReactNode;
  caption?: string;
  opcoesColunas?: Record<number, OpcoesColuna>;
}) {
  const [painelAberto, setPainelAberto] = useState(false);
  const idPainel = useId();
  const colunasComOpcoes = opcoesColunas
    ? Object.entries(opcoesColunas).flatMap(([indice, opcoes]) => {
        const cabecalho = headers[Number(indice)];
        return typeof cabecalho === "string" ? [{ nome: traduzir(cabecalho), opcoes }] : [];
      })
    : [];
  const ordenada = colunasComOpcoes.find(coluna => coluna.opcoes.direcao);
  const filtrosAtivos = colunasComOpcoes.filter(coluna => !!coluna.opcoes.filtro?.valor).length;
  const resumoOrdenacao = ordenada
    ? `${traduzir("Ordenado por {0}", { 0: ordenada.nome })} ${ordenada.opcoes.direcao === "asc" ? "↑" : "↓"}`
    : traduzir("Ordem padrão");
  const resumoFiltros = filtrosAtivos === 1
    ? traduzir("1 filtro ativo")
    : filtrosAtivos > 1
      ? traduzir("{0} filtros ativos", { 0: filtrosAtivos })
      : "";
  const resumo = resumoFiltros ? `${resumoOrdenacao} · ${resumoFiltros}` : resumoOrdenacao;
  return (
    <>
    {opcoesColunas && <div className={`table-colunas-mobile${painelAberto ? " table-colunas-mobile--aberto" : ""}`} role="group" aria-label={traduzir("Ordenar e filtrar colunas")}>
      <button type="button" className="table-colunas-mobile__toggle" aria-expanded={painelAberto} aria-controls={idPainel}
        onClick={() => setPainelAberto(aberto => !aberto)}>
        <span className="table-colunas-mobile__icone" aria-hidden="true"><Icon name="arrows" size={18} /></span>
        <span className="table-colunas-mobile__texto">
          <strong>{traduzir("Ordenar e filtrar")}</strong>
          <span className="table-colunas-mobile__resumo">{resumo}</span>
        </span>
        <Icon name="chevron-down" size={18} className="table-colunas-mobile__seta" />
      </button>
      <div id={idPainel} className="table-colunas-mobile__painel" hidden={!painelAberto}>
        <div className="table-colunas-mobile__grade">
          {headers.map((h, i) => opcoesColunas[i] && typeof h === "string" ? <MenuColuna key={i} nome={traduzir(h)} opcoes={opcoesColunas[i]} /> : null)}
        </div>
      </div>
    </div>}
    <div className="table-wrap table-wrap--responsiva">
      <table className="table">
        {caption && <caption className="visually-hidden">{caption}</caption>}
        <thead>
          <tr>
            {headers.map((h, i) => (
              <th key={i} scope="col" aria-sort={opcoesColunas?.[i]?.direcao === "asc" ? "ascending" : opcoesColunas?.[i]?.direcao === "desc" ? "descending" : undefined}>
                {typeof h === "string" && opcoesColunas?.[i] ? <><span className="coluna-menu__rotulo-mobile">{traduzir(h)}</span><MenuColuna nome={traduzir(h)} opcoes={opcoesColunas[i]} /></> : typeof h === "string" ? traduzir(h) : h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>{rotularLinhas(children, headers)}</tbody>
      </table>
    </div>
    </>
  );
}
