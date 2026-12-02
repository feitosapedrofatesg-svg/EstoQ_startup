import { useEffect, useMemo, useRef, useState } from "react";
import { AlertBanner, Button, Field, Input, Modal, NumberField, Select } from "./UI";
import { ajustarEtiquetas } from "./Etiquetas";
import { useFetch } from "../lib/hooks";
import { montarEtiquetasEmLote, type FormatoEtiquetas, type TamanhoEtiqueta } from "../lib/impressaoEtiquetas";
import { fmtDate, fmtNum } from "../lib/format";
import { t } from "../lib/i18n";
import type { EtiquetaNotaDTO } from "../lib/types";

export function EtiquetasNota({ notaId, onClose }: { notaId: number; onClose: () => void }) {
  const { data, loading, error, refresh } = useFetch<EtiquetaNotaDTO[]>(`/api/notas-fiscais/${notaId}/etiquetas`);
  const [copias, setCopias] = useState<Record<number, number>>({});
  const [medidas, setMedidas] = useState<TamanhoEtiqueta>({ largura: 60, altura: 40, margem: 2 });
  const [formato, setFormato] = useState<FormatoEtiquetas>("a4");
  const [erroPrevia, setErroPrevia] = useState("");
  const [erroImpressao, setErroImpressao] = useState("");
  const iframe = useRef<HTMLIFrameElement>(null);
  const itens = useMemo(() => (data ?? []).map(item => ({ ...item, quantidade: copias[item.itemId]
    ?? (Number.isInteger(item.quantidadeRecebida) && item.quantidadeRecebida > 0 && item.quantidadeRecebida <= 500 ? item.quantidadeRecebida : 1) })), [data, copias]);
  const total = itens.reduce((soma, item) => soma + item.quantidade, 0);

  useEffect(() => {
    const doc = iframe.current?.contentDocument;
    if (!data || !doc) return;
    setErroImpressao("");
    try {
      montarEtiquetasEmLote(doc, itens, medidas, formato); ajustarEtiquetas(doc); setErroPrevia("");
    } catch (e) {
      doc.body?.replaceChildren();
      setErroPrevia(e instanceof Error ? e.message : t("Não foi possível preparar as etiquetas."));
    }
  }, [data, itens, medidas, formato]);

  const imprimir = () => {
    if (error || erroPrevia || !itens.length) return;
    setErroImpressao("");
    const janela = window.open("", "_blank", "width=900,height=700");
    if (!janela) { setErroImpressao(t("Permita a abertura de janelas para imprimir.")); return; }
    try {
      montarEtiquetasEmLote(janela.document, itens, medidas, formato);
      janela.requestAnimationFrame(() => {
        try { ajustarEtiquetas(janela.document); janela.focus(); janela.print(); }
        catch (e) { setErroImpressao(e instanceof Error ? e.message : ""); janela.close(); }
      });
    } catch (e) { setErroImpressao(e instanceof Error ? e.message : ""); janela.close(); }
  };

  return <Modal open width="lg" title={t("Etiquetas desta entrada")} onClose={onClose} footer={<>
    <Button variant="ghost" onClick={onClose}>{t("Fechar")}</Button>
    <Button icon="printer" onClick={imprimir} disabled={loading || !!error || !!erroPrevia || !itens.length}>{t("Imprimir todas as etiquetas")}</Button>
  </>}>
    <p>{t("Confira quantas etiquetas precisa por item. Use 0 para não imprimir um item.")}</p>
    {loading && !data && <p role="status">{t("Carregando etiquetas…")}</p>}
    {error && <div role="alert"><AlertBanner tone="bad">{error} <Button variant="ghost" size="sm" onClick={() => void refresh()}>{t("Tentar novamente")}</Button></AlertBanner></div>}
    {(erroPrevia || erroImpressao) && <div role="alert"><AlertBanner tone="bad">{erroPrevia || erroImpressao}</AlertBanner></div>}
    {itens.some(item => !item.lote.dataValidade) && <AlertBanner tone="warn">{t("Itens sem validade informada serão identificados na etiqueta.")}</AlertBanner>}
    <ul className="etiquetas-nota__lista" aria-label={t("Itens recebidos")}>
      {itens.map(item => <li key={item.itemId} className="etiquetas-nota__item">
        <div><strong>{item.lote.produtoNome}</strong>
          <p className="muted">{t("Recebido:")} {fmtNum(item.quantidadeRecebida)} {item.unidadeRecebida}</p>
          <p className="muted">{t("Lote")}: {item.lote.codigo} · {t("Validade")}: {item.lote.dataValidade ? fmtDate(item.lote.dataValidade) : t("Não informada")}</p>
        </div>
        <Field label={t("Etiquetas")} htmlFor={`etiquetas-item-${item.itemId}`}>
          <Input id={`etiquetas-item-${item.itemId}`} aria-label={t("Etiquetas de {0}", { 0: item.lote.produtoNome })} type="number" inputMode="numeric" min={0} max={500} step={1}
            value={item.quantidade} onChange={e => setCopias(anteriores => ({ ...anteriores, [item.itemId]: e.target.value === "" ? 0 : Number(e.target.value) }))} />
        </Field>
      </li>)}
    </ul>
    <p role="status"><strong>{t("Total: {0} etiquetas", { 0: fmtNum(total) })}</strong></p>
    <Field label={t("Papel de impressão")} htmlFor="etiquetas-formato">
      <Select id="etiquetas-formato" value={formato} onChange={e => setFormato(e.target.value as FormatoEtiquetas)}>
        <option value="a4">{t("Folha A4 — várias etiquetas por página")}</option>
        <option value="individual">{t("Impressora de etiquetas — uma por página")}</option>
      </Select>
    </Field>
    <div className="form-grid-3">{([["largura", "Largura (mm)"], ["altura", "Altura (mm)"], ["margem", "Margens (mm)"]] as const).map(([chave, label]) =>
      <NumberField key={chave} label={t(label)} value={medidas[chave]} min={chave === "margem" ? 0 : chave === "largura" ? 30 : 20} max={200}
        onValue={valor => setMedidas(anteriores => ({ ...anteriores, [chave]: valor ?? 0 }))} />)}</div>
    <p className="muted">{t("Imprima em escala de 100%, sem cabeçalhos e rodapés. Confira o tamanho e o espaçamento do papel de etiquetas.")}</p>
    <iframe title={t("Prévia das etiquetas desta entrada")} ref={iframe} className="etiquetas-nota__previa" />
  </Modal>;
}
