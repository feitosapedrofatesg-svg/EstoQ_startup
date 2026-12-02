import { fmtDate } from "./format";
import { t } from "./i18n";
import type { LoteDTO } from "./types";

export interface TamanhoEtiqueta { largura: number; altura: number; margem: number }
export type FormatoEtiquetas = "individual" | "a4";
export interface LoteEtiquetas { lote: LoteDTO; quantidade: number }

export function montarEtiquetasEmLote(doc: Document, itens: LoteEtiquetas[], m: TamanhoEtiqueta, formato: FormatoEtiquetas) {
  const total = itens.reduce((soma, item) => soma + item.quantidade, 0);
  if (![m.largura, m.altura, m.margem].every(Number.isFinite)
    || m.largura < 30 || m.largura > 200 || m.altura < 20 || m.altura > 200 || m.margem < 0
    || m.largura - 2 * m.margem < 20 || m.altura - 2 * m.margem < 15
    || itens.some(item => !Number.isInteger(item.quantidade) || item.quantidade < 0 || item.quantidade > 500)
    || total < 1 || total > 2000) throw new Error(t("Confira as dimensões e as quantidades: até 500 por item e 2.000 por impressão."));
  const selecionados = itens.filter(item => item.quantidade > 0);
  if (selecionados.some(({ lote }) => !lote.codigo || !lote.produtoNome))
    throw new Error(t("Produto ou lote não informado. Atualize o registro antes de imprimir."));
  if (formato === "a4" && m.largura > 194) throw new Error(t("A largura da etiqueta deve caber na área útil da folha A4 (194 mm)."));
  const colunas = Math.max(1, Math.floor(196 / (m.largura + 2)));
  const linhas = Math.max(1, Math.floor(283 / (m.altura + 2)));
  const porFolha = colunas * linhas;
  doc.open(); doc.write("<!doctype html><html><head></head><body></body></html>"); doc.close();
  doc.title = t("Etiquetas"); doc.documentElement.lang = document.documentElement.lang;
  const css = doc.createElement("style");
  css.textContent = `@page{size:${formato === "a4" ? "A4" : `${m.largura}mm ${m.altura}mm`};margin:${formato === "a4" ? "8mm" : "0"}}
html,body{margin:0;padding:0;color:#000;background:#fff;font-family:Arial,sans-serif;font-size:10pt}
.folha{display:grid;grid-template-columns:repeat(${colunas},${m.largura}mm);gap:2mm;align-content:start;break-after:page;page-break-after:always}
.folha:last-child{break-after:auto;page-break-after:auto}
.etiqueta{box-sizing:border-box;width:${m.largura}mm;height:${m.altura}mm;padding:${m.margem}mm;overflow:hidden;break-inside:avoid;page-break-inside:avoid;${formato === "individual" ? "break-after:page;page-break-after:always;" : ""}}
.etiqueta:last-child{break-after:auto;page-break-after:auto}
.conteudo{width:100%;height:100%;overflow-wrap:anywhere;line-height:1.2}strong{display:block;font-size:1.15em;margin-bottom:1mm}p{margin:0 0 1mm}
@media screen{.etiqueta{outline:1px dashed #888}${formato === "a4" ? ".folha{margin:8mm;width:194mm;margin-bottom:12mm}" : ".etiqueta{margin-bottom:2mm}"}}`;
  doc.head.append(css);
  let indice = 0;
  let folha: HTMLElement = doc.body;
  for (const { lote, quantidade } of selecionados) {
    for (let copia = 0; copia < quantidade; copia++, indice++) {
      if (formato === "a4" && indice % porFolha === 0) {
        folha = doc.createElement("div"); folha.className = "folha"; doc.body.append(folha);
      }
      const etiqueta = doc.createElement("section"); etiqueta.className = "etiqueta";
      const conteudo = doc.createElement("div"); conteudo.className = "conteudo"; etiqueta.append(conteudo);
      for (const [tag, valor] of [["strong", lote.produtoNome], ["p", `${t("Lote")}: ${lote.codigo}${lote.loteFabricante ? ` · ${lote.loteFabricante}` : ""}`],
        ["p", `${t("Validade")}: ${lote.dataValidade ? fmtDate(lote.dataValidade) : t("Não informada")}`]]) {
        const elemento = doc.createElement(tag); elemento.textContent = valor; conteudo.append(elemento);
      }
      folha.append(etiqueta);
    }
  }
}
