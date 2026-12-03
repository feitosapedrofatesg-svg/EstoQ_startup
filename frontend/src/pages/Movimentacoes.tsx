import { traduzir } from "../lib/i18n";
import { Etiquetas } from "../components/Etiquetas";
import { fmtLote } from "../lib/format";
import { mensagemErro } from "../lib/api";
import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useAuth } from "../store/auth";
import { useFetch, useTodasPaginas } from "../lib/hooks";
import { api } from "../lib/api";
import { PERFIL_LABEL } from "../lib/perfis";
import {
  PageHeader,
  LinkButton,
  Card,
  Button,
  Modal,
  Field,
  Input,
  Select,
  NumberField,
  SearchSelect,
  Segmented,
  Checkbox,
  DataTable,
  Badge,
  EmptyState,
} from "../components/UI";
import { fmtDateTime, fmtNum, fmtMoney, hojeISO, diasAtrasISO, parseDecimal } from "../lib/format";
import type {
  EstoqueDTO,
  MovimentacaoDTO,
  MovimentacaoResultadoDTO,
  ProdutoDTO,
  TipoMovimentacao,
  UnidadeMedida,
  UsuarioResponseDTO,
} from "../lib/types";
import { useToast } from "../store/toast";
import { ITENS_POR_PAGINA, Paginacao } from "../components/Paginacao";
import type { DirecaoColuna, OpcoesColuna } from "../components/MenuColuna";


const TIPO_LABEL: Record<TipoMovimentacao, string> = {
  ENTRADA: "Entrada",
  CONSUMO: "Consumo",
  DESPERDICIO: "Desperdício",
  AJUSTE: "Ajuste",
};

const TIPO_TONE: Record<TipoMovimentacao, "good" | "info" | "bad" | "neutral"> = {
  ENTRADA: "good",
  CONSUMO: "info",
  DESPERDICIO: "bad",
  AJUSTE: "neutral",
};

export function Movimentacoes() {
  const { isAdmin } = useAuth();
  const toast = useToast();
  const [params, setParams] = useSearchParams();

  const tipo = params.get("tipo") ?? "TODOS";
  const produtoId = params.get("produto") ?? "";
  const usuarioId = params.get("usuario") ?? "";
  const [inicio, setInicio] = useState(diasAtrasISO(30));
  const [fim, setFim] = useState(hojeISO());
  const [etiqueta,setEtiqueta]=useState<number|null>(null);
  const [showRegister, setShowRegister] = useState(false);
  const [pagina, setPagina] = useState(0);
  const [filtrosColuna, setFiltrosColuna] = useState({ produto: "", lote: "", motivo: "" });
  const [ordem, setOrdem] = useState({ coluna: "data", direcao: "desc" as DirecaoColuna });

  useEffect(() => { setPagina(0); }, [tipo, produtoId, usuarioId, inicio, fim]);

  const setTipo = (v: string) => {
    const next = new URLSearchParams(params);
    if (v === "TODOS") next.delete("tipo");
    else next.set("tipo", v);
    setParams(next, { replace: true });
  };

  const setUsuario = (value: string) => {
    const next = new URLSearchParams(params);
    if (value) next.set("usuario", value);
    else next.delete("usuario");
    setParams(next, { replace: true });
  };

  const qs = new URLSearchParams();
  if (tipo !== "TODOS") qs.set("tipo", tipo);
  if (produtoId) qs.set("produtoId", produtoId);
  if (usuarioId) qs.set("usuarioId", usuarioId);
  if (inicio) qs.set("dataInicio", inicio);
  if (fim) qs.set("dataFim", fim);

  const { data, loading, error, refresh } = useFetch<MovimentacaoDTO[]>(
    `/api/movimentacoes?${qs.toString()}`
  );
  const { data: produtos } = useFetch<EstoqueDTO[]>("/api/estoque");
  const { data: usuarios, loading: loadingUsuarios, error: erroUsuarios, refresh: refreshUsuarios } =
    useTodasPaginas<UsuarioResponseDTO>("/api/usuarios?sort=nome,asc");
  const usuarioOpts = useMemo(() => {
    const options = [
      { value: "", label: "Todos os usuários" },
      ...(usuarios ?? []).map(u => ({ value: String(u.id), label: u.nome,
        sub: `${u.email} · ${traduzir(PERFIL_LABEL[u.perfil])}${u.ativo ? "" : ` · ${traduzir("Inativo")}`}` })),
    ];
    if (usuarioId && !options.some(o => o.value === usuarioId)) {
      options.push({ value: usuarioId, label: `Usuário #${usuarioId}` });
    }
    return options;
  }, [usuarios, usuarioId]);
  const nomeUsuario = (m: MovimentacaoDTO) => m.tipo === "AJUSTE"
    ? m.usuarioContagemNome || traduzir("Não identificado")
    : m.usuarioNome || usuarios?.find(u => u.id === m.usuarioId)?.nome || traduzir("Não identificado");
  const nomeMotivo = (m: MovimentacaoDTO) => m.motivo ? traduzir(m.motivo.replaceAll("_", " ")) : "—";
  const valorMovimento = (m: MovimentacaoDTO) => m.tipo === "ENTRADA" ? m.valorTotalPago ?? 0
    : m.tipo === "CONSUMO" ? m.custoConsumo ?? 0
      : m.tipo === "DESPERDICIO" ? m.valorPrejuizo ?? 0 : m.valorAjuste ?? m.valorPrejuizo ?? 0;
  const opcoesUnicas = (valores: { valor: string; nome: string }[]) => [
    { valor: "", nome: traduzir("Todos") },
    ...Array.from(new Map(valores.filter(v => v.valor).map(v => [v.valor, v])).values())
      .sort((a, b) => a.nome.localeCompare(b.nome, "pt-BR", { sensitivity: "base" })),
  ];
  const linhasFiltradas = useMemo(() => {
    const linhas = (data ?? []).filter(m =>
      (!filtrosColuna.produto || String(m.produtoId) === filtrosColuna.produto) &&
      (!filtrosColuna.lote || String(m.loteId ?? "") === filtrosColuna.lote) &&
      (!filtrosColuna.motivo || (m.motivo ?? "") === filtrosColuna.motivo));
    const chave = (m: MovimentacaoDTO): string | number => {
      switch (ordem.coluna) {
        case "data": return new Date(m.dataHora).getTime();
        case "tipo": return traduzir(TIPO_LABEL[m.tipo]);
        case "produto": return m.produtoNome;
        case "lote": return fmtLote(m.loteCodigo, m.loteFabricante);
        case "quantidade": return Math.abs(m.quantidade);
        case "valor": return valorMovimento(m);
        case "motivo": return nomeMotivo(m);
        case "usuario": return nomeUsuario(m);
        default: return new Date(m.dataHora).getTime();
      }
    };
    return linhas.sort((a, b) => {
      const x = chave(a), y = chave(b);
      const comparacao = typeof x === "number" && typeof y === "number" ? x - y
        : String(x).localeCompare(String(y), "pt-BR", { sensitivity: "base", numeric: true });
      return (ordem.direcao === "asc" ? comparacao : -comparacao) || b.id - a.id;
    });
  }, [data, filtrosColuna, ordem, usuarios]);
  const movimentacoesVisiveis = useMemo(
    () => linhasFiltradas.slice(pagina * ITENS_POR_PAGINA, (pagina + 1) * ITENS_POR_PAGINA),
    [linhasFiltradas, pagina]
  );
  useEffect(() => {
    const totalPaginas = Math.ceil(linhasFiltradas.length / ITENS_POR_PAGINA);
    if (pagina >= totalPaginas && pagina > 0) setPagina(Math.max(0, totalPaginas - 1));
  }, [linhasFiltradas, pagina]);
  const ordenar = (coluna: string, numerico = false): OpcoesColuna => ({
    direcao: ordem.coluna === coluna ? ordem.direcao : undefined,
    ordenar: direcao => { setPagina(0); setOrdem({ coluna, direcao }); },
    ...(numerico ? { crescente: "Do menor para o maior", decrescente: "Do maior para o menor" } : {}),
  });
  const opcoesColunas: Record<number, OpcoesColuna> = {
    0: ordenar("data"),
    1: { ...ordenar("tipo"), filtro: { valor: tipo === "TODOS" ? "" : tipo,
      alterar: valor => { setPagina(0); setTipo(valor || "TODOS"); },
      opcoes: [{ valor: "", nome: traduzir("Todos os tipos") }, ...(["ENTRADA", "CONSUMO", "DESPERDICIO", "AJUSTE"] as TipoMovimentacao[]).map(valor => ({ valor, nome: traduzir(TIPO_LABEL[valor]) }))] } },
    2: { ...ordenar("produto"), filtro: { valor: filtrosColuna.produto,
      alterar: valor => { setPagina(0); setFiltrosColuna(anterior => ({ ...anterior, produto: valor })); },
      opcoes: opcoesUnicas((data ?? []).map(m => ({ valor: String(m.produtoId), nome: m.produtoNome }))) } },
    3: { ...ordenar("lote"), filtro: { valor: filtrosColuna.lote,
      alterar: valor => { setPagina(0); setFiltrosColuna(anterior => ({ ...anterior, lote: valor })); },
      opcoes: opcoesUnicas((data ?? []).filter(m => m.loteId != null).map(m => ({ valor: String(m.loteId), nome: fmtLote(m.loteCodigo, m.loteFabricante) }))) } },
    4: ordenar("quantidade", true),
    5: ordenar("valor", true),
    6: { ...ordenar("motivo"), filtro: { valor: filtrosColuna.motivo,
      alterar: valor => { setPagina(0); setFiltrosColuna(anterior => ({ ...anterior, motivo: valor })); },
      opcoes: opcoesUnicas((data ?? []).filter(m => m.motivo).map(m => ({ valor: m.motivo!, nome: nomeMotivo(m) }))) } },
    7: { ...ordenar("usuario"), filtro: { valor: usuarioId,
      alterar: valor => { setPagina(0); setUsuario(valor); },
      opcoes: [{ valor: "", nome: traduzir("Todos os usuários") }, ...(usuarios ?? []).map(u => ({ valor: String(u.id), nome: u.nome }))],
      carregando: loadingUsuarios, erro: erroUsuarios, tentarNovamente: () => void refreshUsuarios() } },
  };
  const filtrosAtivos = tipo !== "TODOS" || !!usuarioId || Object.values(filtrosColuna).some(Boolean) || ordem.coluna !== "data" || ordem.direcao !== "desc";
  const limparFiltrosColunas = () => {
    setTipo("TODOS"); setUsuario(""); setFiltrosColuna({ produto: "", lote: "", motivo: "" });
    setOrdem({ coluna: "data", direcao: "desc" }); setPagina(0);
  };
  const produtoOpts = useMemo(
    () =>
      (produtos ?? []).map((p) => ({
        value: String(p.produtoId),
        label: p.produtoNome,
        sub: `${p.categoriaNome} · ${p.unidadeMedida}`,
      })),
    [produtos]
  );

  const totalPeriodo = useMemo(() => {
    if (!data) return { custoConsumo: 0, prejuizo: 0, compras: 0 };
    return data!.reduce(
      (acc, m) => {
        if (m.tipo === "CONSUMO") acc.custoConsumo += m.custoConsumo ?? 0;
        acc.prejuizo += m.valorPrejuizo ?? 0;
        if (m.tipo === "ENTRADA") acc.compras += m.valorTotalPago ?? 0;
        return acc;
      },
      { custoConsumo: 0, prejuizo: 0, compras: 0 }
    );
  }, [data]);

  return (
    <>
      <PageHeader
        title={traduzir("Movimentações")}
        subtitle={traduzir("Tudo o que sai e entra do estoque, com histórico completo.")}
        actions={
          // Entrada é exclusiva do ADMIN (SecurityConfig). Consumo e desperdício
          // têm telas próprias.
          isAdmin && (
            <>
              <LinkButton to="/notas-fiscais" variant="outline" icon="arrows">{" "}{traduzir("Importar nota fiscal")}{" "}</LinkButton>
              <Button icon="plus" onClick={() => setShowRegister(true)}>{" "}{traduzir("Registrar entrada")}{" "}</Button>
            </>
          )
        }
      />

      {error && <div className="alertbanner alertbanner--bad">{traduzir(error)}</div>}

      <div className="mini-stats">
        <div className="mini-stat">
          <span>{" "}{traduzir("Compras no período")}{" "}</span>
          <strong>{fmtMoney(totalPeriodo.compras)}</strong>
        </div>
        <div className="mini-stat">
          <span>{" "}{traduzir("Consumo registrado")}{" "}</span>
          <strong>{fmtMoney(totalPeriodo.custoConsumo)}</strong>
        </div>
        <div className="mini-stat">
          <span>{" "}{traduzir("Desperdício (prejuízo)")}{" "}</span>
          <strong className="text-bad">{fmtMoney(totalPeriodo.prejuizo)}</strong>
        </div>
      </div>

      <Card
        title={traduzir("Histórico")}
        className="movimentacoes-historico"
        actions={
          <div className="filters">
            <Segmented
              label={traduzir("Filtrar por tipo")}
              value={tipo}
              onChange={setTipo}
              items={[
                { value: "TODOS", label: "Todos" },
                { value: "ENTRADA", label: "Entradas" },
                { value: "CONSUMO", label: "Consumos" },
                { value: "DESPERDICIO", label: "Desperdícios" },
                { value: "AJUSTE", label: "Ajustes" },
              ]}
            />
            <div className="movimentacoes-usuario">
              <SearchSelect label={traduzir("Usuário")} htmlFor="mv-usuario" options={usuarioOpts} value={usuarioId}
                onValue={setUsuario} placeholder={loadingUsuarios ? traduzir("Carregando usuários…") : traduzir("Todos os usuários")} />
            </div>
            <div className="filters__dates">
              <Field label={traduzir("De")} htmlFor="mv-inicio">
                <Input id="mv-inicio" type="date" value={inicio} onChange={(e) => setInicio(e.target.value)} />
              </Field>
              <Field label={traduzir("Até")} htmlFor="mv-fim">
                <Input id="mv-fim" type="date" value={fim} onChange={(e) => setFim(e.target.value)} />
              </Field>
            </div>
            <Button className="movimentacoes-atualizar" variant="ghost" size="sm" icon="refresh" onClick={() => void refresh()}>
              {" "}{traduzir("Atualizar")}{" "}</Button>
          </div>
        }
      >
        {erroUsuarios && <div className="alertbanner alertbanner--bad" role="alert">
          {" "}{traduzir("Não foi possível carregar os usuários. O filtro selecionado foi mantido.")}{" "}
          <Button size="sm" variant="ghost" onClick={() => void refreshUsuarios()}>{" "}{traduzir("Tentar carregar usuários")}{" "}</Button>
        </div>}
        {loading && !data ? (
          <p className="muted">{" "}{traduzir("Carregando…")}{" "}</p>
        ) : (
          <>
            {filtrosAtivos && <div className="table-toolbar"><Button className="table-filtros-ativos__limpar" variant="ghost" size="sm" icon="x" onClick={limparFiltrosColunas}>{traduzir("Limpar filtros e ordenação")}</Button></div>}
            <DataTable
              caption={traduzir("Movimentações do estoque")}
              headers={[traduzir("Quando"), traduzir("Tipo"), traduzir("Produto"), traduzir("Lote"), traduzir("Quantidade"), traduzir("Valor"), traduzir("Motivo"), traduzir("Usuário"), ""]}
              opcoesColunas={opcoesColunas}
            >
              {!movimentacoesVisiveis.length && <tr><td colSpan={9}><EmptyState
                title={traduzir(data?.length ? "Nada com esses filtros" : usuarioId ? "Nenhuma movimentação para este usuário no período" : "Nenhuma movimentação no período")}
                text={traduzir(data?.length ? "Ajuste ou limpe os filtros para ver mais itens." : isAdmin
                  ? "Use o botão Registrar entrada para lançar compras e produtos que entraram no estoque."
                  : "Consulte as telas de Consumo e Desperdício para registrar as saídas do estoque.")}
                icon="clipboard-list" /></td></tr>}
              {movimentacoesVisiveis.map((m) => (
                <tr key={m.id}>
                  <td className="muted-cell">{fmtDateTime(m.dataHora)}</td>
                  <td>
                    <Badge tone={TIPO_TONE[m.tipo]}>{traduzir(TIPO_LABEL[m.tipo])}</Badge>
                  </td>
                  <td>
                    <strong>{m.produtoNome}</strong>
                    {m.observacao && <span className="cell-sub">{m.observacao}</span>}
                  </td>
                  <td className="muted-cell">{fmtLote(m.loteCodigo, m.loteFabricante)}</td>
                  <td>
                    <span className={m.tipo === "DESPERDICIO" ? "text-bad" : ""}>
                      {m.tipo === "ENTRADA" ? "+" : m.tipo === "AJUSTE" && (m.diferencaApurada ?? 0) >= 0 ? "+" : "−"}
                      {fmtNum(Math.abs(m.quantidade))} {m.unidadeMedida?.toLowerCase()}
                    </span>
                  </td>
                  <td>
                    {m.tipo === "ENTRADA"
                      ? fmtMoney(m.valorTotalPago ?? 0)
                      : m.tipo === "CONSUMO"
                        ? fmtMoney(m.custoConsumo ?? 0)
                        : m.tipo === "DESPERDICIO"
                          ? fmtMoney(m.valorPrejuizo ?? 0)
                          : fmtMoney(m.valorAjuste ?? m.valorPrejuizo)}
                  </td>
                  <td className="muted-cell">{nomeMotivo(m)}</td>
                  <td className="muted-cell">{nomeUsuario(m)}</td>
                  <td>{m.tipo==="ENTRADA" && m.loteId && <Button size="sm" variant="outline" icon="printer" onClick={()=>setEtiqueta(m.loteId)}>{" "}{traduzir("Imprimir etiqueta")}{" "}</Button>}</td>
                </tr>
              ))}
            </DataTable>
            <Paginacao dados={null} totalItens={linhasFiltradas.length} itensPorPagina={ITENS_POR_PAGINA} pagina={pagina} alterar={setPagina} />
          </>
        )}
      </Card>

      {etiqueta && <Etiquetas loteId={etiqueta} onClose={()=>setEtiqueta(null)} />}
      {showRegister && (
        <RegisterEntrada
          initialProduto={produtoId}
          produtoOpts={produtoOpts}
          onClose={() => setShowRegister(false)}
          onDone={(resultado) => {
            setEtiqueta(resultado.movimentacoes[0]?.loteId ?? null);
            setShowRegister(false);
            void refresh();
            toast.success(traduzir("Entrada registrada"));
          }}
        />
      )}
    </>
  );
}

/** Entrada de mercadoria: só o ADMIN lança (POST /api/entradas). */
export function RegisterEntrada({
  initialProduto = "",
  produtoOpts,
  onClose,
  onDone,
}: {
  initialProduto?: string;
  produtoOpts?: { value: string; label: string; sub?: string }[];
  onClose: () => void;
  onDone: (resultado:MovimentacaoResultadoDTO) => void;
}) {
  const [produtoId, setProdutoId] = useState(initialProduto);
  const {data: estoqueEntrada}=useFetch<EstoqueDTO[]>(produtoOpts ? null : "/api/estoque");
  const opcoesEntrada=produtoOpts ?? (estoqueEntrada ?? []).map(p=>({value:String(p.produtoId),label:p.produtoNome,sub:p.unidadeMedida}));
  const [quantidade, setQuantidade] = useState<number | null>(null);
  const [observacao, setObservacao] = useState("");
  const [loteFabricante, setLoteFabricante] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [valorTotalPago, setValorTotalPago] = useState<number | null>(null);
  const [unidadeCompra, setUnidadeCompra] = useState<UnidadeMedida>("KG");
  const [porEmbalagem, setPorEmbalagem] = useState(false);
  const [conteudoEmbalagem, setConteudoEmbalagem] = useState<number | null>(null);
  const [unidadeConteudo, setUnidadeConteudo] = useState<UnidadeMedida>("KG");
  const [dataValidade, setDataValidade] = useState("");
  const [semCusto, setSemCusto] = useState(false);

  const { data: detalheProduto } = useFetch<ProdutoDTO>(
    produtoId ? `/api/produtos/${produtoId}` : null
  );

  useEffect(() => {
    if (detalheProduto?.unidadeMedida) {
      setUnidadeCompra(detalheProduto.unidadeMedida);
      setUnidadeConteudo(detalheProduto.unidadeMedida);
      setConteudoEmbalagem(null);
    }
  }, [detalheProduto?.id, detalheProduto?.unidadeMedida]);

  const validate = (): string | null => {
    if (!produtoId) return "Escolha um produto.";
    if (!quantidade || quantidade <= 0) return "Informe uma quantidade maior que zero.";
    if (porEmbalagem && (!conteudoEmbalagem || conteudoEmbalagem <= 0)) return "Informe o conteúdo de cada embalagem.";
    if (!semCusto && (valorTotalPago === null || valorTotalPago < 0))
      return "Informe o valor total pago, ou marque como Sem custo.";
    if (valorTotalPago === 0) setSemCusto(true);
    return null;
  };

  const submit = async () => {
    const v = validate();
    if (v) {
      setError(v);
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      const resultado=await api.post<MovimentacaoResultadoDTO>("/api/entradas", {
        produtoId: Number(produtoId),
        quantidade,
        valorTotalPago: semCusto ? 0 : valorTotalPago ?? 0,
        unidadeCompra: porEmbalagem ? "UN" : unidadeCompra,
        ...(porEmbalagem ? { conteudoEmbalagem, unidadeConteudo } : {}),
        dataValidade: dataValidade || null,
        semCusto,
        observacao: observacao || null,
        loteFabricante: loteFabricante.trim() || null,
      });
      onDone(resultado);
    } catch (e) {
      setError(mensagemErro(e));
    } finally {
      setSubmitting(false);
    }
  };

  const unidadeEstoque = detalheProduto?.unidadeMedida ?? "UN";
  const compativeis = (unidade: UnidadeMedida) => unidade === "KG" || unidade === "G" ? ["KG", "G"]
    : unidade === "L" || unidade === "ML" ? ["L", "ML"] : ["UN"];
  const origem = porEmbalagem ? unidadeConteudo : unidadeCompra;
  const escala = origem === unidadeEstoque ? 1 : (origem === "G" || origem === "ML") ? 0.001 : 1000;
  const totalEntrada = quantidade == null || (porEmbalagem && conteudoEmbalagem == null) ? null
    : quantidade * (porEmbalagem ? conteudoEmbalagem ?? 0 : 1) * escala;

  return (
    <Modal
      open
      onClose={onClose}
      title={traduzir("Registrar entrada")}
      width="md"
      footer={
        <>
          <Button variant="ghost" onClick={onClose} disabled={submitting}>
            {" "}{traduzir("Cancelar")}{" "}</Button>
          <Button onClick={() => void submit()} loading={submitting} icon="check">
            {" "}{traduzir("Registrar entrada")}{" "}</Button>
        </>
      }
    >
      {error && (
        <div className="alertbanner alertbanner--bad" role="alert">
          {traduzir(error)}
        </div>
      )}

      <SearchSelect
        label={traduzir("Produto")}
        options={opcoesEntrada}
        value={produtoId}
        onValue={(v) => {
          setProdutoId(v);
          setError(null);
        }}
        placeholder={traduzir("Buscar produto…")}
        required
      />

      <Field label={traduzir("Lote do fabricante (opcional)")} htmlFor="entrada-lote-fabricante">
        <Input id="entrada-lote-fabricante" maxLength={50} value={loteFabricante} onChange={e => setLoteFabricante(e.target.value)} placeholder={traduzir("Número impresso na embalagem")} />
      </Field>
      <Field label={traduzir("Como informar a compra")} htmlFor="entrada-modo">
        <Select id="entrada-modo" value={porEmbalagem ? "embalagem" : "direta"} onChange={e => { setPorEmbalagem(e.target.value === "embalagem"); setQuantidade(null); }}>
          <option value="direta">{" "}{traduzir("Quantidade direta")}{" "}</option><option value="embalagem">{" "}{traduzir("Por embalagem")}{" "}</option>
        </Select>
      </Field>
      <div className="form-grid-2 entrada-quantidade">
        <NumberField
          label={porEmbalagem ? traduzir("Quantidade de embalagens") : traduzir("Quantidade")}
          value={quantidade}
          onValue={setQuantidade}
          min={0}
          placeholder={traduzir("Ex.: 5")}
          suffix={porEmbalagem ? "embalagens" : unidadeCompra}
          error={error && quantidade && quantidade <= 0 ? error : null}
        />
        <Field label={traduzir("Unidade da compra")} htmlFor="entrada-unidade-compra">
          <Select
            id="entrada-unidade-compra"
            disabled={porEmbalagem}
            value={porEmbalagem ? "UN" : unidadeCompra}
            onChange={(e) => setUnidadeCompra(e.target.value as UnidadeMedida)}
          >
            {(porEmbalagem ? ["UN"] : compativeis(unidadeEstoque)).map((u) => (
              <option key={u} value={u}>
                {u === "UN" ? traduzir("Unidade (UN)") : u}
              </option>
            ))}
          </Select>
        </Field>
      </div>
      {porEmbalagem && <div className="form-grid-2 entrada-quantidade">
        <NumberField label={traduzir("Conteúdo de cada embalagem")} value={conteudoEmbalagem} onValue={setConteudoEmbalagem} min={0} suffix={unidadeConteudo} />
        <Field label={traduzir("Unidade do conteúdo")} htmlFor="entrada-unidade-conteudo">
          <Select id="entrada-unidade-conteudo" value={unidadeConteudo} onChange={e => setUnidadeConteudo(e.target.value as UnidadeMedida)}>
            {compativeis(unidadeEstoque).map(u => <option key={u} value={u}>{u}</option>)}
          </Select>
        </Field>
      </div>}
      {totalEntrada !== null && <p><strong>{" "}{traduzir("Entrada:")}{" "}{fmtNum(totalEntrada)} {unidadeEstoque}</strong></p>}
      {porEmbalagem && unidadeEstoque === "UN" && <p className="muted">{" "}{traduzir("Informe unidades por embalagem: 1 para item avulso ou a quantidade de itens por pacote/caixa. Não informe peso ou volume.")}{" "}</p>}
      <Field label={traduzir("Valor total pago (R$)")} htmlFor="ent-valor" required={!semCusto}>
        <div className="input-group">
          <input
            id="ent-valor"
            className="input"
            inputMode="decimal"
            placeholder={traduzir("Ex.: 120,00")}
            disabled={semCusto}
            value={valorTotalPago === null ? "" : String(valorTotalPago).replace(".", ",")}
            onChange={(e) => {
              const n = parseDecimal(e.target.value);
              setValorTotalPago(n);
            }}
          />
          <span className="input-group__suffix">{" "}{traduzir("R$")}{" "}</span>
        </div>
      </Field>
      <Checkbox checked={semCusto} onChange={setSemCusto} label={traduzir("Entrada sem custo (doação, produção interna)")} />
      <div className="form-grid-2">
        <Field label={traduzir("Validade (opcional)")} htmlFor="ent-validade">
          <Input
            id="ent-validade"
            type="date"
            value={dataValidade}
            onChange={(e) => setDataValidade(e.target.value)}
          />
        </Field>
        <Field label={traduzir("Observação")} htmlFor="ent-obs">
          <Input
            id="ent-obs"
            placeholder={traduzir("Fornecedor, nota, lote…")}
            value={observacao}
            onChange={(e) => setObservacao(e.target.value)}
          />
        </Field>
      </div>
    </Modal>
  );
}
