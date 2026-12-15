import { useState, type CSSProperties } from "react";
import { CmvGauge } from "./Charts";
import { Icon } from "./Icon";
import { traduzir, idiomaAtual } from "../lib/i18n";
import { fmtMoney, fmtNum, fmtPct } from "../lib/format";
import "./SimuladorCmv.css";

type CampoId = "estoqueInicial" | "entradas" | "consumo" | "desperdicio" | "faturamento";
type Valores = Record<CampoId, number>;

const CAMPOS: {
  id: CampoId;
  rotulo: string;
  ajuda: string;
  min: number;
  max: number;
  passo: number;
}[] = [
  {
    id: "estoqueInicial",
    rotulo: "Estoque inicial",
    ajuda: "O que já estava na cozinha no começo do período.",
    min: 0,
    max: 30000,
    passo: 500,
  },
  {
    id: "entradas",
    rotulo: "Entradas no período",
    ajuda: "Compras e recebimentos que aumentaram o estoque.",
    min: 0,
    max: 100000,
    passo: 500,
  },
  {
    id: "consumo",
    rotulo: "Consumo no período",
    ajuda: "Mercadoria que virou preparo e venda.",
    min: 0,
    max: 80000,
    passo: 500,
  },
  {
    id: "desperdicio",
    rotulo: "Desperdício no período",
    ajuda: "Perda por validade, sobra, deterioração ou preparo.",
    min: 0,
    max: 15000,
    passo: 100,
  },
  {
    id: "faturamento",
    rotulo: "Faturamento mensal",
    ajuda: "Total de vendas do período. É a base do percentual.",
    min: 10000,
    max: 300000,
    passo: 1000,
  },
];

const EXEMPLO: Valores = {
  estoqueInicial: 6000,
  entradas: 32000,
  consumo: 24000,
  desperdicio: 1800,
  faturamento: 80000,
};

const META_EXEMPLO = 35;
const METAS = [25, 30, 35, 40];

const moedaCompacta = (valor: number) =>
  new Intl.NumberFormat(idiomaAtual(), {
    style: "currency",
    currency: "BRL",
    maximumFractionDigits: 0,
  }).format(valor);

const percentualDoTotal = (parte: number, total: number) =>
  total > 0 ? Math.max(0, Math.min(100, (parte / total) * 100)) : 0;

export function SimuladorCmv() {
  const [valores, setValores] = useState<Valores>(EXEMPLO);
  const [meta, setMeta] = useState(META_EXEMPLO);

  const disponivel = valores.estoqueInicial + valores.entradas;
  const saidas = valores.consumo + valores.desperdicio;
  const estoqueFinal = disponivel - saidas;
  const cmv = valores.estoqueInicial + valores.entradas - estoqueFinal;
  const percentual = valores.faturamento > 0
    ? Math.round((cmv / valores.faturamento) * 1000) / 10
    : null;
  const diferenca = percentual !== null ? Math.abs(meta - percentual) : 0;
  const pontoDeCmv = valores.faturamento * 0.01;
  const desperdicioNoCmv = percentualDoTotal(valores.desperdicio, cmv);
  const consumoNoCmv = percentualDoTotal(valores.consumo, cmv);
  const estoqueInvalido = estoqueFinal < 0;
  const dentroDaMeta = !estoqueInvalido && percentual !== null && percentual <= meta;

  const status = estoqueInvalido
    ? { classe: "alerta", texto: traduzir("Revise os valores") }
    : dentroDaMeta
      ? { classe: "bom", texto: traduzir("Dentro da meta") }
      : { classe: "ruim", texto: traduzir("Acima da meta") };

  const atualizar = (id: CampoId, valor: number) => {
    setValores((atuais) => ({ ...atuais, [id]: valor }));
  };

  const restaurar = () => {
    setValores(EXEMPLO);
    setMeta(META_EXEMPLO);
  };

  const leitura = estoqueInvalido
    ? traduzir("As saídas superam o estoque disponível. Ajuste as entradas ou reduza consumo e desperdício.")
    : percentual === null
      ? traduzir("Informe um faturamento maior que zero para calcular o percentual.")
      : dentroDaMeta
        ? traduzir(
            "O CMV está {0} pontos percentuais abaixo da meta. Com {1} de faturamento, cada ponto de CMV vale {2} por mês.",
            { 0: fmtNum(diferenca), 1: fmtMoney(valores.faturamento), 2: fmtMoney(pontoDeCmv) }
          )
        : traduzir(
            "O CMV está {0} pontos percentuais acima da meta. O desperdício representa {1} do CMV; revise compras e perdas antes de cortar o menu.",
            { 0: fmtNum(diferenca), 1: fmtPct(desperdicioNoCmv) }
          );

  return (
    <section id="simulador" className="home-simulador" aria-labelledby="titulo-simulador">
      <div className="home__barra">
        <header className="home-secao__cabecalho">
          <p className="home-kicker">{traduzir("Exemplo interativo")}</p>
          <h2 id="titulo-simulador" className="home-titulo">{traduzir("Veja o CMV funcionando")}</h2>
          <p className="home-intro">
            {traduzir("Mova os valores de entrada, consumo, desperdício e faturamento. O painel recalcula na hora, como no app. Cada ponto percentual que você reduz equivale a aproximadamente 1% do faturamento do mês.")}
          </p>
        </header>

        <div className="simulador">
          <div className="simulador__controles">
            <div className="simulador__controles-topo">
              <strong>{traduzir("Ajuste os valores")}</strong>
              <span>{traduzir("Arraste os controles")}</span>
            </div>

            <fieldset className="simulador__campos">
              <legend className="visually-hidden">{traduzir("Valores da simulação")}</legend>
              {CAMPOS.map((campo) => {
                const valor = valores[campo.id];
                const preenchimento = percentualDoTotal(valor - campo.min, campo.max - campo.min);
                const estilo = { "--pct": `${preenchimento}%` } as CSSProperties;
                return (
                  <label className="simulador__campo" key={campo.id} htmlFor={`sim-${campo.id}`}>
                    <span className="simulador__campo-topo">
                      <span>{traduzir(campo.rotulo)}</span>
                      <output htmlFor={`sim-${campo.id}`}>{moedaCompacta(valor)}</output>
                    </span>
                    <input
                      id={`sim-${campo.id}`}
                      type="range"
                      min={campo.min}
                      max={campo.max}
                      step={campo.passo}
                      value={valor}
                      aria-label={traduzir(campo.rotulo)}
                      aria-describedby={`sim-${campo.id}-ajuda`}
                      style={estilo}
                      onChange={(evento) => atualizar(campo.id, Number(evento.target.value))}
                    />
                    <span className="simulador__ajuda" id={`sim-${campo.id}-ajuda`}>
                      {traduzir(campo.ajuda)}
                    </span>
                  </label>
                );
              })}
            </fieldset>

            <div className="simulador__meta">
              <span className="simulador__meta-rotulo">{traduzir("Meta de CMV")}</span>
              <div className="simulador__meta-opcoes" role="group" aria-label={traduzir("Meta de CMV")}>
                {METAS.map((opcao) => (
                  <button
                    key={opcao}
                    type="button"
                    aria-pressed={meta === opcao}
                    onClick={() => setMeta(opcao)}
                  >
                    {opcao}%
                  </button>
                ))}
              </div>
            </div>

            <button type="button" className="simulador__reset" onClick={restaurar}>
              <Icon name="refresh" size={16} />
              {traduzir("Restaurar exemplo")}
            </button>
          </div>

          <div className="simulador__resultado">
            <div className="simulador__janela-topo">
              <div>
                <span className="simulador__janela-titulo">
                  <Icon name="chart" size={18} />
                  {traduzir("Relatórios e CMV")}
                </span>
                <span className="simulador__selo">{traduzir("Simulação com dados de exemplo")}</span>
              </div>
              <span className={`simulador__status simulador__status--${status.classe}`} role="status" aria-live="polite">
                {status.texto}
              </span>
            </div>

            <div className="simulador__cmv">
              <div className="simulador__cmv-topo">
                <div>
                  <span className="simulador__rotulo">{traduzir("CMV do período")}</span>
                  <p className="simulador__valor">{fmtMoney(cmv)}</p>
                  <p className="simulador__base">{traduzir("de {0} faturados", { 0: fmtMoney(valores.faturamento) })}</p>
                </div>
                <div className="simulador__percentual-bloco">
                  <span className="simulador__rotulo">{traduzir("Sobre o faturamento")}</span>
                  <p className="simulador__percentual" aria-live="polite">{fmtPct(percentual)}</p>
                </div>
              </div>
              <CmvGauge percentual={percentual} ideal={meta} label={traduzir("CMV")} />
            </div>

            <dl className="simulador__linhas">
              <div className="simulador__linha">
                <dt>{traduzir("Estoque inicial")}</dt>
                <dd>{fmtMoney(valores.estoqueInicial)}</dd>
              </div>
              <div className="simulador__linha">
                <dt>{traduzir("Entradas no período")}</dt>
                <dd>{fmtMoney(valores.entradas)}</dd>
              </div>
              <div className="simulador__linha">
                <dt>{traduzir("Consumo registrado")}</dt>
                <dd>− {fmtMoney(valores.consumo)}</dd>
              </div>
              <div className="simulador__linha">
                <dt>{traduzir("Desperdício")}</dt>
                <dd>− {fmtMoney(valores.desperdicio)}</dd>
              </div>
              <div className="simulador__linha simulador__linha--total">
                <dt>{traduzir("Estoque final")}</dt>
                <dd className={estoqueInvalido ? "simulador__negativo" : undefined}>{fmtMoney(estoqueFinal)}</dd>
              </div>
            </dl>

            <div className="simulador__kpis">
              <div className="simulador__kpi">
                <span>{traduzir("Faturamento usado")}</span>
                <strong>{fmtMoney(valores.faturamento)}</strong>
              </div>
              <div className="simulador__kpi simulador__kpi--ponto">
                <span>{traduzir("1 ponto de CMV")}</span>
                <strong>{fmtMoney(pontoDeCmv)}</strong>
              </div>
              <div className="simulador__kpi">
                <span>{traduzir("Desperdício sobre o CMV")}</span>
                <strong>{fmtPct(desperdicioNoCmv)}</strong>
              </div>
            </div>

            <div className="simulador__composicao">
              <div
                className="simulador__barra"
                role="img"
                aria-label={traduzir("Composição do CMV: {0} de consumo e {1} de desperdício.", {
                  0: fmtMoney(valores.consumo),
                  1: fmtMoney(valores.desperdicio),
                })}
              >
                <span className="simulador__barra-consumo" style={{ width: `${consumoNoCmv}%` }} />
                <span className="simulador__barra-desperdicio" style={{ width: `${desperdicioNoCmv}%` }} />
              </div>
              <div className="simulador__legenda">
                <span>
                  <i className="simulador__ponto simulador__ponto--consumo" aria-hidden="true" />
                  {traduzir("Consumo")} <strong>{fmtMoney(valores.consumo)}</strong>
                </span>
                <span>
                  <i className="simulador__ponto simulador__ponto--desperdicio" aria-hidden="true" />
                  {traduzir("Desperdício")} <strong>{fmtMoney(valores.desperdicio)}</strong>
                </span>
              </div>
            </div>

            <p className={`simulador__leitura${estoqueInvalido ? " simulador__leitura--alerta" : ""}`} role="status">
              <Icon name={estoqueInvalido ? "alert-triangle" : dentroDaMeta ? "check-circle" : "info"} size={18} />
              <span>{leitura}</span>
            </p>

            <p className="simulador__nota">
              {traduzir("Simulação simplificada. No EstoQ, o CMV usa estoque inicial, compras e estoque final; o faturamento é informado dia a dia.")}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
