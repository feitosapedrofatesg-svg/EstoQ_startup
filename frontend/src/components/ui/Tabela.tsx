import { traduzir } from "../../lib/i18n";
import { type ReactNode } from "react";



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
  return (
    <>
    {opcoesColunas && <div className="table-colunas-mobile" role="group" aria-label={traduzir("Ordenar e filtrar colunas")}>
      {headers.map((h, i) => opcoesColunas[i] && typeof h === "string" ? <MenuColuna key={i} nome={traduzir(h)} opcoes={opcoesColunas[i]} /> : null)}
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
