import { traduzir } from "../lib/i18n";
import { mensagemErro } from "../lib/api";
import { limpezaPorUnidade, unidadesLimpeza } from "../lib/estoqueLimpeza";
import { estoquePorUnidade } from "../lib/estoquePorUnidade";
import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { api } from "../lib/api";
import { useTodasPaginas } from "../lib/hooks";
import { fmtDate, fmtMoney, fmtNum, parseDecimal } from "../lib/format";
import type { CategoriaDTO, ItemNotaFiscalDTO, NotaFiscalDTO, ProdutoDTO, UnidadeMedida } from "../lib/types";
import { PageHeader, Card, Button, LinkButton, Field, Input, Select, Checkbox, SearchSelect, AlertBanner } from "../components/UI";
import { useToast } from "../store/toast";
import { EtiquetasNota } from "../components/EtiquetasNota";

function CampoDecimal({ id, label, value, onValue }: { id: string; label: string; value: number | null; onValue: (valor: number | null) => void }) {
  const [texto, setTexto] = useState(value === null ? "" : String(value).replace(".", ","));
  useEffect(() => { setTexto(value === null ? "" : String(value).replace(".", ",")); }, [value]);
  return <Field label={label} htmlFor={id}><Input id={id} inputMode="decimal" value={texto}
    onChange={e => setTexto(e.target.value)} onBlur={() => { const novoValor = parseDecimal(texto) ?? null; if (!Object.is(novoValor, value)) onValue(novoValor); }} /></Field>;
}
const UNIDADES: UnidadeMedida[] = ["KG", "G", "L", "ML", "UN"];

const ORIGENS_CATEGORIA: Record<string, string> = {
  FORNECEDOR: "Histórico do fornecedor", CODIGO_BARRAS: "Código de barras", NOME_EXATO: "Nome exato",
  CATALOGO: "Catálogo do restaurante", DESCRICAO: "Descrição da nota", NAO_IDENTIFICADA: "Sem sugestão segura",
  REVISAO: "Escolha na revisão",
};

function atualizarItem(item: ItemNotaFiscalDTO, campos: Partial<ItemNotaFiscalDTO>): ItemNotaFiscalDTO {
  const atualizado = { ...item, ...campos };
  if ("produtoId" in campos || "categoriaId" in campos) {
    atualizado.origemCategoria = "REVISAO";
    atualizado.revisarCategoria = !atualizado.categoriaId;
    atualizado.motivoCategoria = atualizado.categoriaId ? "Categoria escolhida na revisão da nota."
      : "Confira a categoria. Sem escolha, o sistema tenta reconhecer o nome ou usa Sem classificação.";
  } else if ("nomeProduto" in campos) {
    atualizado.categoriaId = null;
    atualizado.origemCategoria = null;
    atualizado.revisarCategoria = true;
    atualizado.motivoCategoria = "O nome foi alterado. Confira a categoria antes de confirmar.";
  }
  return atualizado;
}

function ajustarUnidade(item: ItemNotaFiscalDTO, categorias?: CategoriaDTO[] | null): ItemNotaFiscalDTO {
  if (!item.produtoId && estoquePorUnidade(item.nomeProduto, categorias?.find(c => c.id === item.categoriaId)?.nome)) {
    const limpeza = limpezaPorUnidade(item.nomeProduto, categorias?.find(c => c.id === item.categoriaId)?.nome);
    const avulsa = /^(UN|UN1|UND|UNID|UNIDADE|UNIDADES|PC|PC1|PCA|FR|FR1|FRASCO|FRASCO1)$/i.test(item.unidadeNota);
    return { ...item, unidadeEstoque: "UN", fator: item.unidadeEstoque === "UN" ? item.fator : avulsa ? limpeza ? unidadesLimpeza(item.descricao) : 1 : null };
  }
  return item;
}

export function NotasFiscais() {
  const [params, setParams] = useSearchParams();
  const inicioLista = useRef<HTMLDivElement>(null);
  const finalLista = useRef<HTMLDivElement>(null);
  const navegarLista = (destino: HTMLDivElement | null) => {
    if (!destino) return;
    // Mantém a navegação acessível e respeita a preferência por movimento reduzido.
    const reduzirMovimento = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    destino.scrollIntoView({ behavior: reduzirMovimento ? "instant" : "smooth", block: "start" });
    destino.focus({ preventScroll: true });
  };
  const [nota, setNota] = useState<NotaFiscalDTO | null>(null);
  const [itens, setItens] = useState<ItemNotaFiscalDTO[]>([]);
  const [arquivos, setArquivos] = useState<File[]>([]);
  const [previews, setPreviews] = useState<{ nome: string; url: string; indice: number }[]>([]);
  const [ocupado, setOcupado] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const [custosConferidos, setCustosConferidos] = useState(false);
  const [imprimindoEtiquetas, setImprimindoEtiquetas] = useState(false);
  const { data: listaProdutos } = useTodasPaginas<ProdutoDTO>("/api/produtos");
  const produtos = listaProdutos ?? [];
  const { data: categorias } = useTodasPaginas<CategoriaDTO>("/api/categorias?sort=nome,asc");
  const toast = useToast();
  const notaId = params.get("id");
  useEffect(() => {
    const imagens = arquivos.flatMap((arquivo, indice) => /\.(jpe?g|png)$/i.test(arquivo.name)
      ? [{ nome: arquivo.name, indice, url: URL.createObjectURL(arquivo) }] : []);
    setPreviews(imagens);
    return () => imagens.forEach(imagem => URL.revokeObjectURL(imagem.url));
  }, [arquivos]);
  const selecionarArquivos = (novos: File[]) => {
    setArquivos(novos); setNota(null); setItens([]); setCustosConferidos(false);
    setErro(null); setParams({}, { replace: true });
  };
  const ordenar = (indice: number, deslocamento: number) => {
    const copia = [...arquivos]; const destino = indice + deslocamento;
    [copia[indice], copia[destino]] = [copia[destino], copia[indice]];
    selecionarArquivos(copia);
  };

  const mostrar = (resultado: NotaFiscalDTO) => {
    setImprimindoEtiquetas(false);
    setNota(resultado);
    setItens(resultado.confirmada ? resultado.itens : resultado.itens.map(i => ajustarUnidade(i, categorias)));
    setCustosConferidos(false);
  };
  useEffect(() => {
    let ativo = true;
    if (notaId && nota?.id !== Number(notaId)) {
      void api.get<NotaFiscalDTO>(`/api/notas-fiscais/${notaId}`)
        .then(resultado => { if (ativo) mostrar(resultado); })
        .catch(e => { if (ativo) setErro(mensagemErro(e)); });
    }
    return () => { ativo = false; };
  }, [notaId]);

  useEffect(() => {
    if (nota && !nota.confirmada) setItens(anteriores => anteriores.map(i => ajustarUnidade(i, categorias)));
  }, [categorias, nota?.id, nota?.confirmada]);

  const revisarUnidade = (item: ItemNotaFiscalDTO, campos: Partial<ItemNotaFiscalDTO>) => {
    return ajustarUnidade(atualizarItem(item, campos), categorias);
  };
  const alterar = (id: number, campos: Partial<ItemNotaFiscalDTO>) => {
    setItens(anteriores => anteriores.map(i => i.id === id ? revisarUnidade(i, campos) : i));
    setCustosConferidos(false);
  };
  const analisar = async () => {
    setErro(null);
    if (!arquivos.length || arquivos.length > 10 || arquivos.reduce((s, a) => s + a.size, 0) > 4 * 1024 * 1024) {
      setErro(traduzir("Selecione um documento ou até dez imagens, somando no máximo 4 MB.")); return;
    }
    setOcupado(true);
    try {
      const corpo = new FormData(); arquivos.forEach(a => corpo.append("arquivos", a));
      const resultado = await api.post<NotaFiscalDTO>("/api/notas-fiscais/analisar", corpo);
      mostrar(resultado); setParams({ id: String(resultado.id) }, { replace: true });
    } catch (e) { setErro(mensagemErro(e)); }
    finally { setOcupado(false); }
  };
  const confirmar = async () => {
    if (!nota) return;
    if (pendencias.length) {
      setErro(traduzir("Ajuste as pendências indicadas abaixo antes de confirmar a entrada."));
      return;
    }
    setErro(null); setOcupado(true);
    try {
      const resultado = await api.post<NotaFiscalDTO>(`/api/notas-fiscais/${nota.id}/confirmar`, {
        version: nota.version, custosConferidos,
        itens: itens.map(({ id, selecionado, produtoId, nomeProduto, categoriaId, unidadeEstoque, quantidadeNota,
          fator, valorEntrada, validade, loteFabricante }) => ({ id, selecionado, produtoId,
          nomeProduto, categoriaId, unidadeEstoque, quantidadeNota, fator, valorEntrada, validade, loteFabricante: loteFabricante?.trim() || null,
          embalagemConfirmada: custosConferidos, leituraConferida: custosConferidos })),
      });
      mostrar(resultado);
      setImprimindoEtiquetas(resultado.confirmada);
      toast.success(traduzir("Entrada confirmada"), traduzir("Produtos, lotes e estoque foram atualizados."));
    } catch (e) { setErro(mensagemErro(e)); }
    finally { setOcupado(false); }
  };
  const selecionados = itens.filter(i => i.selecionado);
  const totalSelecionado = selecionados.reduce((s, i) => s + (i.valorEntrada ?? 0), 0);
  const totalRevisado = itens.reduce((s, i) => s + (i.selecionado ? i.valorEntrada ?? 0 : nota?.itens.find(o => o.id === i.id)?.valorEntrada ?? 0), 0);
  const totalFecha = !!nota && Math.abs(totalRevisado - nota.valorTotal) < 0.005;
  // O botão não esconde a causa do bloqueio: cada pendência aparece junto da confirmação.
  const pendencias: string[] = [];
  if (!selecionados.length) pendencias.push("Selecione pelo menos um item para entrar no estoque.");
  if (!totalFecha) pendencias.push("A soma dos custos precisa fechar o total da nota.");
  for (const item of selecionados) {
    const linha = `Item ${item.numero} (${item.descricao})`;
    if (!item.produtoId && !item.nomeProduto?.trim()) pendencias.push(`${linha}: informe o nome do produto.`);
    if (!Number.isFinite(item.quantidadeNota * (item.fator ?? 0)) || item.quantidadeNota <= 0 || (item.fator ?? 0) <= 0)
      pendencias.push(`${linha}: informe quantidade e conteúdo da embalagem maiores que zero.`);
    if (!Number.isFinite(item.valorEntrada) || item.valorEntrada < 0)
      pendencias.push(`${linha}: informe um custo válido, igual ou maior que zero.`);
  }

  return <>
    <PageHeader title={traduzir("Importar nota fiscal")} subtitle={traduzir("Leia a nota, confira os itens e confirme a entrada no estoque.")}
      actions={<LinkButton to="/movimentacoes" variant="outline">{" "}{traduzir("Voltar às movimentações")}{" "}</LinkButton>} />
    {erro && <AlertBanner tone="bad">{traduzir(erro)}</AlertBanner>}
    <Card title={traduzir("Documento da compra")}>
      <Field label={traduzir("Nota fiscal em PDF, XML, JPG ou PNG")} htmlFor="nota-arquivos">
        <Input id="nota-arquivos" type="file" multiple accept=".pdf,.xml,.jpg,.jpeg,.png,application/pdf,application/xml,text/xml,image/jpeg,image/png"
          disabled={ocupado} onChange={e => { selecionarArquivos(Array.from(e.target.files ?? [])); }} />
      </Field>
      <Field label={traduzir("Fotografar a nota pelo celular")} htmlFor="nota-camera">
        <Input id="nota-camera" type="file" accept="image/jpeg,image/png" capture="environment" disabled={ocupado}
          onChange={e => { const foto = e.target.files?.[0]; if (foto) selecionarArquivos([...arquivos.filter(a => /\.(jpe?g|png)$/i.test(a.name)), foto]); e.target.value = ""; }} />
      </Field>
      <p className="muted">{" "}{traduzir("Um PDF/XML ou até dez fotos da mesma nota, na ordem das páginas. Até 4 MB no total. O estoque só muda após a confirmação.")}{" "}</p>
      {previews.length > 0 && <div className="nota-fotos">
        {previews.map(imagem => <figure key={imagem.url}>
          <a href={imagem.url} target="_blank" rel="noreferrer" aria-label={traduzir("Abrir imagem da página {0}",{0:imagem.indice + 1})}>
            <img src={imagem.url} alt={traduzir("Página {0} da nota fiscal",{0:imagem.indice + 1})} />
          </a>
          <figcaption>{" "}{traduzir("Página")}{" "}{imagem.indice + 1} · {imagem.nome}</figcaption>
          <div className="form-actions">
            <Button size="sm" variant="outline" disabled={ocupado || imagem.indice === 0} aria-label={traduzir("Mover página {0} para antes",{0:imagem.indice + 1})} onClick={() => ordenar(imagem.indice, -1)}>{" "}{traduzir("Antes")}{" "}</Button>
            <Button size="sm" variant="outline" disabled={ocupado || imagem.indice === arquivos.length - 1} aria-label={traduzir("Mover página {0} para depois",{0:imagem.indice + 1})} onClick={() => ordenar(imagem.indice, 1)}>{" "}{traduzir("Depois")}{" "}</Button>
            <Button size="sm" variant="danger" disabled={ocupado} aria-label={traduzir("Remover página {0}",{0:imagem.indice + 1})} onClick={() => selecionarArquivos(arquivos.filter((_, indice) => indice !== imagem.indice))}>{" "}{traduzir("Remover")}{" "}</Button>
          </div>
        </figure>)}
      </div>}
      {previews.length > 0 && <p className="muted">{" "}{traduzir("Clique na imagem para conferir em outra aba enquanto revisa os itens.")}{" "}</p>}
      <Button loading={ocupado} disabled={!arquivos.length} onClick={() => void analisar()}>{" "}{traduzir("Ler nota fiscal")}{" "}</Button>
    </Card>
    {nota && <>
      <Card title={traduzir("NF-e {0} · {1}",{0:nota.numero,1:nota.fornecedor})}>
        {!nota.confirmada && <p className="muted">{" "}{traduzir("Novos restaurantes já têm categorias padrão. Os itens são associados pelo catálogo e pelo nome do produto; os não reconhecidos entram em “Sem classificação”. Você pode alterar as sugestões abaixo.")}{" "}</p>}
        <p>{" "}{traduzir("Emissão:")}{" "}{fmtDate(nota.emissao)}{" "}{traduzir("· Total:")}{" "}<strong>{fmtMoney(nota.valorTotal)}</strong></p>
        <p className="muted" style={{ overflowWrap: "anywhere" }}>{" "}{traduzir("Chave:")}{" "}{nota.chave}</p>
        {nota.avisos.map((aviso, index) => <AlertBanner key={index} tone="warn">{aviso}</AlertBanner>)}
        {nota.confirmada ? <AlertBanner tone="good">{" "}{traduzir("Esta nota já foi importada. Enviá-la novamente não duplica o estoque.")}{" "}</AlertBanner>
          : <><p>{selecionados.length}{" "}{traduzir("de")}{" "}{itens.length}{" "}{traduzir("itens selecionados · Entrada:")}{" "}<strong>{fmtMoney(totalSelecionado)}</strong></p>
          <Field label={traduzir("Categoria para todos os produtos novos")} htmlFor="nota-categoria-geral">
            <Select id="nota-categoria-geral" defaultValue="" onChange={e => {
              const categoriaId = Number(e.target.value) || null;
              setItens(prev => prev.map(i => !i.produtoId ? revisarUnidade(i, { categoriaId }) : i)); setCustosConferidos(false);
            }}><option value="">{" "}{traduzir("Usar classificação automática")}{" "}</option>{(categorias ?? []).map(c => <option key={c.id} value={c.id}>{c.nome}</option>)}</Select>
          </Field></>}
      </Card>
      {nota.confirmada && <Card title={traduzir("Etiquete os itens recebidos")}
        actions={<Button icon="printer" onClick={() => setImprimindoEtiquetas(true)}>{traduzir("Imprimir etiquetas desta entrada")}</Button>}>
        <p>{traduzir("A entrada está concluída. Prepare as etiquetas de todos os itens desta nota para colocar nos produtos recebidos.")}</p>
      </Card>}
      <nav className="nota-navegacao" aria-label={traduzir("Navegação dos itens da nota fiscal")}>
        <Button variant="outline" onClick={() => navegarLista(inicioLista.current)}>{" "}{traduzir("↑ Voltar ao início")}{" "}</Button>
        <Button onClick={() => navegarLista(finalLista.current)}>{" "}{traduzir("↓ Ir ao final da lista")}{" "}</Button>
      </nav>
      <div ref={inicioLista} className="nota-lista-destino" tabIndex={-1} aria-label={traduzir("Início da lista de itens")} />
      {itens.map(item => <Card key={`${nota.id}-${item.id}`} className={item.incerto && !nota.confirmada ? "nota-item--ocr" : ""} title={`${item.numero}. ${item.descricao}`}>
        <p className="muted">{" "}{traduzir("Código")}{" "}{item.codigo}{" "}{traduzir("· Nota:")}{" "}{fmtNum(item.quantidadeNota)} {item.unidadeNota}{" "}{traduzir("· Bruto:")}{" "}{fmtMoney(item.valorBruto)}{" "}{traduzir("· Desconto:")}{" "}{fmtMoney(item.desconto)}{" "}{traduzir("· Ajuste rateado:")}{" "}{fmtMoney(item.valorRateado)}</p>
        {!nota.confirmada && <Checkbox checked={item.selecionado} onChange={selecionado => alterar(item.id, { selecionado })} label={traduzir("Incluir este item no estoque")} />}
        {item.selecionado && <fieldset disabled={ocupado || nota.confirmada} style={{ border: 0, padding: 0, minWidth: 0 }}>
          <SearchSelect label={traduzir("Produto do catálogo")} options={[{ value: "novo", label: "Criar produto novo" }, ...produtos.map(p => ({ value: String(p.id), label: p.nome, sub: `${p.categoriaNome} · ${p.unidadeMedida}` }))]}
            value={item.produtoId ? String(item.produtoId) : "novo"} onValue={valor => {
              const produto = produtos.find(p => String(p.id) === valor);
              alterar(item.id, { produtoId: produto?.id ?? null, nomeProduto: produto?.nome ?? item.descricao.slice(0, 120),
                categoriaId: produto?.categoriaId ?? null, unidadeEstoque: produto?.unidadeMedida ?? item.unidadeEstoque,
                fator: produto?.unidadeMedida !== item.unidadeEstoque ? null : item.fator,
                embalagemConfirmada: false });
            }} />
          {!item.produtoId && <div className="form-grid-2">
            <Field label={traduzir("Nome do novo produto")} htmlFor={`nota-nome-${item.id}`}><Input id={`nota-nome-${item.id}`} value={item.nomeProduto} maxLength={120} onChange={e => alterar(item.id, { nomeProduto: e.target.value })} /></Field>
            <Field label={traduzir("Categoria")} htmlFor={`nota-categoria-${item.id}`}><Select id={`nota-categoria-${item.id}`} value={item.categoriaId ?? ""} onChange={e => alterar(item.id, { categoriaId: Number(e.target.value) || null })}>
              <option value="">{" "}{traduzir("Automática · Sem classificação se não reconhecido")}{" "}</option>{(categorias ?? []).map(c => <option key={c.id} value={c.id}>{c.nome}</option>)}
            </Select></Field>
          </div>}
          {!nota.confirmada && item.motivoCategoria && <AlertBanner tone={item.revisarCategoria ? "warn" : "info"}>
            <strong>{item.revisarCategoria ? traduzir("Conferir categoria") : traduzir("Categoria sugerida")}</strong>
            {item.origemCategoria && <> · {ORIGENS_CATEGORIA[item.origemCategoria] ?? traduzir("Sugestão automática")}</>}
            <p>{item.motivoCategoria}</p>
            {item.produtoId && <p>{" "}{traduzir("Categoria do catálogo:")}{" "}<strong>{produtos.find(p => p.id === item.produtoId)?.categoriaNome
              ?? categorias?.find(c => c.id === item.categoriaId)?.nome ?? traduzir("Carregando…")}</strong>.
              {item.revisarCategoria && <> {" "}{traduzir("Para alterar o cadastro,")}{" "}<LinkButton to="/catalogo" variant="outline" size="sm">{" "}{traduzir("Abrir catálogo")}{" "}</LinkButton></>}
            </p>}
          </AlertBanner>}
          <div className="form-grid-2">
            <CampoDecimal label={traduzir("Quantidade na nota")} id={`nota-qtd-${item.id}`} value={item.quantidadeNota} onValue={quantidadeNota => alterar(item.id, { quantidadeNota: quantidadeNota ?? NaN })} />
            <Field label={traduzir("Unidade no estoque")} htmlFor={`nota-unidade-${item.id}`}><Select id={`nota-unidade-${item.id}`} value={item.unidadeEstoque} disabled={!!item.produtoId || estoquePorUnidade(item.nomeProduto, categorias?.find(c => c.id === item.categoriaId)?.nome)} onChange={e => alterar(item.id, { unidadeEstoque: e.target.value as UnidadeMedida, fator: null, embalagemConfirmada: false })}>
              {UNIDADES.map(u => <option key={u} value={u}>{u}</option>)}
            </Select></Field>
            <CampoDecimal label={item.unidadeEstoque === "UN" ? traduzir("Unidades por item da nota") : traduzir("Conteúdo de cada unidade da nota")} id={`nota-fator-${item.id}`} value={item.fator} onValue={fator => alterar(item.id, { fator, embalagemConfirmada: false })} />
            <CampoDecimal label={traduzir("Custo total deste item (R$)")} id={`nota-custo-${item.id}`} value={item.valorEntrada} onValue={valorEntrada => alterar(item.id, { valorEntrada: valorEntrada ?? NaN })} />
            <Field label={traduzir("Lote do fabricante (opcional)")} htmlFor={`nota-lote-${item.id}`}><Input id={`nota-lote-${item.id}`} maxLength={50} value={item.loteFabricante ?? ""} onChange={e => alterar(item.id, { loteFabricante: e.target.value })} /></Field>
            <Field label={traduzir("Validade (opcional)")} htmlFor={`nota-validade-${item.id}`}><Input id={`nota-validade-${item.id}`} type="date" value={item.validade ?? ""} onChange={e => alterar(item.id, { validade: e.target.value || null })} /></Field>
          </div>
          {item.unidadeEstoque === "UN" && <p className="muted">{" "}{traduzir("Informe 1 para item avulso ou a quantidade de unidades por pacote/caixa. Ex.: pacote com 6 esponjas = 6 UN. Peso e volume não multiplicam o estoque.")}{" "}</p>}
          {item.fator === null && <AlertBanner tone="warn">{" "}{traduzir("Conteúdo não identificado ou em conflito com o histórico. Informe o conteúdo por item da nota antes de confirmar.")}{" "}</AlertBanner>}
          <p><strong>{item.fator === null ? traduzir("Entrada: conteúdo pendente") : traduzir("Entrada: {0} {1}",{0:fmtNum(item.quantidadeNota * item.fator),1:item.unidadeEstoque})}</strong>{item.fator !== null && <> ({fmtNum(item.quantidadeNota)}{" "}{traduzir("×")}{" "}{fmtNum(item.fator)})</>}</p>
        </fieldset>}
      </Card>)}
      <div ref={finalLista} className="nota-lista-destino" tabIndex={-1} aria-label={traduzir("Final da lista de itens")} />
      {!nota.confirmada && <Card title={traduzir("Confirmar entrada")}>
        <p>{" "}{traduzir("Custo dos itens selecionados:")}{" "}<strong>{fmtMoney(totalSelecionado)}</strong></p>
        <p>{" "}{traduzir("Conferência da nota inteira:")}{" "}{fmtMoney(totalRevisado)}{" "}{traduzir("de")}{" "}{fmtMoney(nota.valorTotal)}</p>
        {!totalFecha && <AlertBanner tone="warn">{" "}{traduzir("Os custos precisam fechar o total da nota, considerando também as linhas desmarcadas.")}{" "}</AlertBanner>}
        <p className="muted">{" "}{traduzir("A conferência abaixo vale para todos os itens, incluindo os dados da imagem, as unidades e o conteúdo das embalagens.")}{" "}</p>
        <Checkbox checked={custosConferidos} onChange={setCustosConferidos} label={traduzir("Conferi os itens, os descontos e os custos rateados")} />
        {custosConferidos && pendencias.length > 0 && <AlertBanner tone="warn">
          <strong>{" "}{traduzir("Pendências para confirmar a entrada:")}{" "}</strong>
          <ul>{pendencias.map((pendencia, indice) => <li key={indice}>{pendencia}</li>)}</ul>
        </AlertBanner>}
        {erro && <AlertBanner tone="bad">{traduzir(erro)}</AlertBanner>}
        <Button loading={ocupado} disabled={!custosConferidos} onClick={() => void confirmar()}>{" "}{traduzir("Confirmar entrada no estoque")}{" "}</Button>
      </Card>}
    </>}
    {nota?.confirmada && imprimindoEtiquetas && <EtiquetasNota key={nota.id} notaId={nota.id} onClose={() => setImprimindoEtiquetas(false)} />}
  </>;
}
