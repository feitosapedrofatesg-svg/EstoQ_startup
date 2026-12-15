import { traduzir } from "../lib/i18n";
import { Link } from "react-router-dom";
import { CabecalhoPublico, RodapePublico } from "../components/PaginaPublica";
import { Carrossel, type CarrosselSlide } from "../components/Carrossel";
import { Icon, type IconName } from "../components/Icon";
import { SimuladorCmv } from "../components/SimuladorCmv";
import "./Home.css";

const ETAPAS: { titulo: string; texto: string; icone: IconName }[] = [
  {
    titulo: "A mercadoria chega",
    texto: "Importe a nota fiscal ou registre uma entrada manual. Lote, validade e custo entram no estoque.",
    icone: "boxes",
  },
  {
    titulo: "O estoque fica organizado",
    texto: "Cada produto tem categoria, unidade, mínimo e saldo. A equipe consulta o mesmo número.",
    icone: "tags",
  },
  {
    titulo: "A cozinha dá baixa",
    texto: "O consumo sai do lote que vence primeiro. Embalagens abertas também ficam controladas.",
    icone: "check-circle",
  },
  {
    titulo: "A perda fica separada",
    texto: "Vencimento, sobra ou deterioração entram com motivo. A perda não se confunde com o consumo.",
    icone: "trash",
  },
  {
    titulo: "O físico é conferido",
    texto: "A equipe conta o estoque real. O sistema compara com o saldo e registra a diferença.",
    icone: "scale",
  },
  {
    titulo: "O período é fechado",
    texto: "Compras, consumo, desperdício e faturamento viram CMV, percentual e meta no mesmo relatório.",
    icone: "chart",
  },
];

const PERFIS: { nome: string; texto: string; icone: IconName }[] = [
  {
    nome: "Administrador",
    texto: "Configura a cozinha, acompanha o CMV e fecha o período.",
    icone: "users",
  },
  {
    nome: "Operacional",
    texto: "Registra entradas, notas, consumo, perdas e contagens.",
    icone: "clipboard-list",
  },
  {
    nome: "Cozinha",
    texto: "Dá baixa no consumo, lança desperdício e participa do balanço.",
    icone: "check-circle",
  },
  {
    nome: "Nutricionista",
    texto: "Analisa relatórios, informa faturamento e acompanha a meta.",
    icone: "chart",
  },
];

const RELATORIOS: {
  titulo: string;
  texto: string;
  decisao: string;
  icone: IconName;
  destaque?: boolean;
}[] = [
  {
    titulo: "CMV do período",
    texto: "Estoque inicial, compras, estoque final, CMV e faturamento no mesmo quadro.",
    decisao: "Mostra quanto custou a mercadoria que passou pela cozinha.",
    icone: "chart",
    destaque: true,
  },
  {
    titulo: "Faturamento diário",
    texto: "Cada dia recebe um valor. R$ 0 significa dia sem venda; vazio fica pendente.",
    decisao: "É a base do percentual de CMV.",
    icone: "clock",
  },
  {
    titulo: "CMV mês a mês",
    texto: "Evolução do custo e das compras ao longo dos meses.",
    decisao: "Separa um mês atípico de uma tendência.",
    icone: "chart",
  },
  {
    titulo: "Desperdício por motivo",
    texto: "Prejuízo agrupado por validade, sobra, deterioração ou preparo.",
    decisao: "Mostra onde agir para reduzir a perda.",
    icone: "trash",
  },
  {
    titulo: "Consumo médio",
    texto: "Custo médio por dia da semana e média diária por produto.",
    decisao: "Ajuda a dimensionar compras e produção.",
    icone: "boxes",
  },
  {
    titulo: "Reposição sugerida",
    texto: "Cruza saldo, mínimo e consumo dos últimos 7 dias.",
    decisao: "Sugere quanto comprar sem planilha.",
    icone: "archive",
  },
  {
    titulo: "Meta de CMV",
    texto: "Define o percentual ideal e compara com o período.",
    decisao: "Mostra em pontos percentuais o quanto falta.",
    icone: "check-circle",
  },
  {
    titulo: "Exportação",
    texto: "PDF para compartilhar, Excel para analisar e CSV para integrar.",
    decisao: "Leva o fechamento para a reunião.",
    icone: "download",
  },
];

const ROTINA: { periodo: string; texto: string; icone: IconName }[] = [
  {
    periodo: "Todo dia",
    texto: "Feche o faturamento e registre consumo e perdas. R$ 0 também é informação.",
    icone: "clock",
  },
  {
    periodo: "Toda semana",
    texto: "Olhe consumo médio, desperdício por motivo e reposição sugerida.",
    icone: "chart",
  },
  {
    periodo: "Todo mês",
    texto: "Faça o balanço, feche o CMV, compare com a meta e registre a decisão.",
    icone: "check-circle",
  },
];

const DUVIDAS: { pergunta: string; resposta: string }[] = [
  {
    pergunta: "O EstoQ é um PDV?",
    resposta: "Não. Ele controla estoque, consumo, desperdício e CMV. O faturamento é informado por dia em Relatórios e CMV.",
  },
  {
    pergunta: "Consumo e desperdício são a mesma coisa?",
    resposta: "Não. Consumo virou preparo; desperdício foi perdido, venceu ou foi descartado. Separar os dois mostra o custo real.",
  },
  {
    pergunta: "Por que o percentual de CMV fica pendente?",
    resposta: "Falta faturamento em pelo menos um dia do período. Informe R$ 0 nos dias sem venda para fechar a base.",
  },
  {
    pergunta: "O saldo do sistema é igual ao da geladeira?",
    resposta: "Só depois de uma contagem. O Balanço físico confirma o que existe e corrige a diferença com histórico.",
  },
  {
    pergunta: "Preciso manter uma planilha paralela?",
    resposta: "Não. Estoque, consumo, desperdício, relatórios e exportação ficam no mesmo lugar.",
  },
  {
    pergunta: "Como entram as notas fiscais?",
    resposta: "PDF, XML ou até dez fotos. O sistema lê, você confere os itens e só então o estoque muda.",
  },
  {
    pergunta: "A importação pode duplicar o estoque?",
    resposta: "Não. Reenviar a mesma nota não duplica a entrada; a conferência humana continua obrigatória.",
  },
];

const CENARIOS = [
  {
    foto: "/fotos/caixas.jpg",
    titulo: "O que chegou vira estoque",
    texto: "A entrada por nota ou direta carrega quantidade, fornecedor, lote e validade.",
  },
  {
    foto: "/fotos/cozinha.jpg",
    titulo: "A cozinha registra o que usa",
    texto: "Consumo e desperdício entram na hora, por quem está operando o serviço.",
  },
  {
    foto: "/fotos/insumos.jpg",
    titulo: "O que vence sai antes",
    texto: "Saldo e validade acompanham o que está guardado, sem planilha lateral.",
  },
];

/** Telas reais do sistema, na ordem do carrossel do topo. */
const TELAS: CarrosselSlide[] = [
  {
    src: "/print/catalogo.jpg",
    titulo: "Catálogo",
    alt: "Catálogo do EstoQ com produtos, categorias, unidade de medida e saldo de cada item.",
    width: 1600, height: 772,
  },
  {
    src: "/print/movimentacoes.jpg",
    titulo: "Movimentações",
    alt: "Movimentações do EstoQ com compras, consumo e desperdício registrados no período.",
    width: 1600, height: 772,
  },
  {
    src: "/print/desperdicio.jpg",
    titulo: "Desperdício",
    alt: "Histórico de desperdício do EstoQ com motivo da perda, quantidade e prejuízo.",
    width: 1600, height: 772,
  },
  {
    src: "/print/balanco.jpg",
    titulo: "Balanço físico",
    alt: "Balanço físico do EstoQ com contagem em andamento, saldo do sistema e quantidade física de cada produto.",
    width: 1600, height: 772,
  },
  {
    src: "/print/relatorios-cmv.jpg",
    titulo: "Relatórios e CMV",
    alt: "Relatórios e CMV do EstoQ com custo do período, meta e faturamento por dia.",
    width: 1600, height: 772,
  },
  {
    src: "/print/alertas.jpg",
    titulo: "Central de alertas",
    alt: "Central de alertas do EstoQ aberta sobre o painel, com estoque baixo e lote vencido.",
    width: 1600, height: 772,
  },
];

export function Home() {
  return (
    <div className="home">
      <div className="home__barra">
        <CabecalhoPublico />
      </div>

      <main>
        <section className="home-hero">
          <img className="home-hero__foto" src="/fotos/passe.jpg" alt="" aria-hidden="true" width={1500} height={1000} />
          <div className="home-hero__veu" aria-hidden="true" />
          <div className="home-hero__conteudo">
            <h1>{" "}{traduzir("Menos desperdício, mais lucro.")}{" "}</h1>
            <p>
              {" "}{traduzir("O EstoQ mostra o que entra, o que a cozinha usa e o que sobra. Estoque, validade, consumo, desperdício e CMV na mesma rotina.")}{" "}</p>
            <div className="public-page__actions home-hero__acoes">
              <Link className="btn btn--accent btn--lg" to="/registro">{" "}{traduzir("Cadastrar minha cozinha")}{" "}</Link>
              <Link className="btn btn--outline btn--lg" to="/login">{" "}{traduzir("Entrar")}{" "}</Link>
            </div>
            <ul className="home-hero__selos" aria-label={traduzir("Destaques do EstoQ")}>
              <li><Icon name="check-circle" size={15} />{traduzir("Estoque em tempo real")}</li>
              <li><Icon name="chart" size={15} />{traduzir("CMV por período")}</li>
              <li><Icon name="download" size={15} />{traduzir("PDF, Excel e CSV")}</li>
            </ul>
            <p className="home-hero__nota">{" "}{traduzir("Entre com e-mail e senha ou com sua conta Google.")}{" "}</p>
          </div>
        </section>

        <div className="home__painel">
          <figure className="home-painel">
            <Carrossel slides={TELAS} rotulo="Telas do EstoQ" intervalo={5000} />
            <figcaption>{" "}{traduzir("Telas do EstoQ: catálogo, movimentações, desperdício, balanço, relatórios de CMV e alertas.")}{" "}</figcaption>
          </figure>
        </div>

        <section className="home-secao home-jornada" aria-labelledby="titulo-jornada">
          <div className="home__barra">
            <header className="home-secao__cabecalho">
              <p className="home-kicker">{traduzir("Como funciona")}</p>
              <h2 id="titulo-jornada" className="home-titulo">{traduzir("Da mercadoria ao CMV, sem planilha paralela")}</h2>
              <p className="home-intro">
                {traduzir("Cada etapa alimenta a próxima. O que a cozinha registra hoje vira número confiável no fechamento do período.")}
              </p>
            </header>

            <ol className="jornada">
              {ETAPAS.map((etapa, indice) => (
                <li key={etapa.titulo} className="jornada__item">
                  <div className="jornada__topo">
                    <span className="jornada__numero" aria-hidden="true">{indice + 1}</span>
                    <span className="jornada__icone" aria-hidden="true"><Icon name={etapa.icone} size={18} /></span>
                    <h3 className="jornada__titulo">{traduzir(etapa.titulo)}</h3>
                  </div>
                  <p className="jornada__texto">{traduzir(etapa.texto)}</p>
                </li>
              ))}
            </ol>

            <div className="perfis">
              <h3 className="perfis__titulo">{traduzir("Cada pessoa vê o que precisa")}</h3>
              {PERFIS.map((perfil) => (
                <div key={perfil.nome} className="perfil">
                  <strong><Icon name={perfil.icone} size={16} />{traduzir(perfil.nome)}</strong>
                  <p>{traduzir(perfil.texto)}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="home-secao home-faixa home-cenarios" aria-labelledby="titulo-cenarios">
          <div className="home__barra">
            <h2 id="titulo-cenarios" className="home-titulo">{" "}{traduzir("Do caminhão à geladeira")}{" "}</h2>
            <ul className="cenario">
              {CENARIOS.map((c) => (
                <li key={c.titulo} className="cenario__item">
                  <img src={c.foto} alt="" aria-hidden="true" width={900} height={700} loading="lazy" />
                  <div className="cenario__texto">
                    <h3>{traduzir(c.titulo)}</h3>
                    <p>{traduzir(c.texto)}</p>
                  </div>
                </li>
              ))}
            </ul>
            <p className="home__creditos">{" "}{traduzir("Fotos de cozinhas e bancas: Rawpixel e StockSnap, domínio público (CC0).")}{" "}</p>
          </div>
        </section>

        <section id="relatorios" className="home-secao home-relatorios" aria-labelledby="titulo-relatorios">
          <div className="home__barra">
            <header className="home-secao__cabecalho">
              <p className="home-kicker">{traduzir("O maior benefício do EstoQ")}</p>
              <h2 id="titulo-relatorios" className="home-titulo">{traduzir("Relatórios e CMV")}</h2>
              <p className="home-intro">
                {traduzir("Relatórios que viram decisão: o custo real da cozinha, o faturamento do período e o caminho para reduzir o CMV sem achismo.")}
              </p>
            </header>

            <div className="relatorios">
              {RELATORIOS.map((relatorio) => (
                <article
                  key={relatorio.titulo}
                  className={`relatorio-card${relatorio.destaque ? " relatorio-card--destaque" : ""}`}
                >
                  <span className="relatorio-card__icone" aria-hidden="true">
                    <Icon name={relatorio.icone} size={20} />
                  </span>
                  <h3>{traduzir(relatorio.titulo)}</h3>
                  <p>{traduzir(relatorio.texto)}</p>
                  <p className="relatorio-card__decisao">
                    <strong>{traduzir("Decisão:")}</strong>{" "}{traduzir(relatorio.decisao)}
                  </p>
                </article>
              ))}
            </div>

            <div className="home-formula">
              <span>
                <Icon name="chart" size={15} />
                <strong>{traduzir("CMV = estoque inicial + compras − estoque final")}</strong>
              </span>
              <span>{traduzir("Percentual = CMV ÷ faturamento do período")}</span>
            </div>

            <div className="home-rotina">
              <h3 className="home-subtitulo">{traduzir("A rotina que faz o número virar ação")}</h3>
              <ul className="rotina">
                {ROTINA.map((item) => (
                  <li key={item.periodo} className="rotina__item">
                    <span className="rotina__marca">
                      <Icon name={item.icone} size={15} />
                      {traduzir(item.periodo)}
                    </span>
                    <p>{traduzir(item.texto)}</p>
                  </li>
                ))}
              </ul>
            </div>

            <div className="home-secao__acao">
              <a className="btn btn--accent btn--raised" href="#simulador">
                <Icon name="chart" size={18} />
                {traduzir("Simular o CMV")}
              </a>
            </div>
          </div>
        </section>

        <SimuladorCmv />

        <section className="home-secao home-duvidas" aria-labelledby="titulo-duvidas">
          <div className="home__barra">
            <header className="home-secao__cabecalho">
              <p className="home-kicker">{traduzir("Antes de começar")}</p>
              <h2 id="titulo-duvidas" className="home-titulo">{traduzir("Dúvidas de quem está na cozinha")}</h2>
              <p className="home-intro">
                {traduzir("Respostas curtas sobre estoque, consumo, CMV e a rotina do restaurante.")}
              </p>
            </header>

            <div className="duvidas">
              {DUVIDAS.map((duvida) => (
                <details key={duvida.pergunta} className="duvida">
                  <summary>{traduzir(duvida.pergunta)}</summary>
                  <p>{traduzir(duvida.resposta)}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        <section className="home-fecho">
          <div className="home__barra home-fecho__conteudo">
            <p className="home-fecho__frase">{" "}{traduzir("Abra a sua cozinha no EstoQ.")}{" "}</p>
            <p className="home-fecho__texto">
              {traduzir("Crie sua conta e comece pelo catálogo. O primeiro balanço mostra o tamanho da oportunidade.")}
            </p>
            <div className="public-page__actions">
              <Link className="btn btn--accent btn--lg" to="/registro">{" "}{traduzir("Cadastrar minha cozinha")}{" "}</Link>
              <Link className="btn btn--outline btn--lg" to="/login">{" "}{traduzir("Entrar")}{" "}</Link>
            </div>
          </div>
        </section>
      </main>

      <div className="home__barra home__rodape">
        <RodapePublico />
      </div>
    </div>
  );
}
