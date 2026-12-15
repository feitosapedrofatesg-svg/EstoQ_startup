import { traduzir, useIdiomaAtual } from "../lib/i18n";
import { useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { PageHeader, Card, EmptyState, LinkButton } from "../components/UI";
import { Icon, type IconName } from "../components/Icon";
import { useAuth } from "../store/auth";
import {
  ARTIGOS,
  CATEGORIAS,
  artigoPorSlug,
  categoriaPorId,
  type ArtigoAjuda,
  type IdCategoria,
} from "../content/ajuda";
import type { Perfil } from "../lib/types";
import "./Ajuda.css";

const ICONES: Record<IdCategoria, IconName> = {
  comecando: "help",
  estoque: "boxes",
  operacao: "check-circle",
  analise: "chart",
  acesso: "users",
};

const normalizar = (texto: string) =>
  texto
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();

function textoDoArtigo(artigo: ArtigoAjuda) {
  return [
    artigo.titulo,
    artigo.resumo,
    ...artigo.palavrasChave,
    ...artigo.passos.flatMap((passo) => [passo.titulo, passo.texto]),
    artigo.dica ?? "",
    ...(artigo.erros ?? []).flatMap((erro) => [erro.pergunta, erro.resposta]),
  ].join(" ");
}

function minutosDeLeitura(artigo: ArtigoAjuda) {
  const palavras = textoDoArtigo(artigo).trim().split(/\s+/).length;
  return Math.max(1, Math.round(palavras / 180));
}

function artigosDoPerfil(perfil?: Perfil) {
  return ARTIGOS.filter((artigo) => !artigo.perfis || (perfil ? artigo.perfis.includes(perfil) : false));
}

function CartaoArtigo({ artigo }: { artigo: ArtigoAjuda }) {
  const categoria = categoriaPorId(artigo.categoria);
  return (
    <Link to={`/ajuda/${artigo.slug}`} className="ajuda-card">
      <span className={`ajuda-card__icone ajuda-card__icone--${artigo.categoria}`} aria-hidden="true">
        <Icon name={ICONES[artigo.categoria]} size={22} />
      </span>
      <span className="ajuda-card__corpo">
        <span className="ajuda-card__categoria">{traduzir(categoria?.rotulo ?? "")}</span>
        <span className="ajuda-card__titulo">{traduzir(artigo.titulo)}</span>
        <span className="ajuda-card__resumo">{traduzir(artigo.resumo)}</span>
        <span className="ajuda-card__meta">
          <Icon name="clock" size={14} />
          {traduzir("{0} min de leitura", { 0: minutosDeLeitura(artigo) })}
          <span aria-hidden="true">·</span>
          {traduzir(artigo.passos.length === 1 ? "1 passo" : "{0} passos", { 0: artigo.passos.length })}
        </span>
      </span>
      <span className="ajuda-card__seta" aria-hidden="true">
        <Icon name="chevron-right" size={18} />
      </span>
    </Link>
  );
}

function Artigo({ artigo }: { artigo: ArtigoAjuda }) {
  const { user } = useAuth();
  const categoria = categoriaPorId(artigo.categoria);
  const relacionados = (artigo.relacionados ?? [])
    .map((slug) => artigoPorSlug(slug))
    .filter((relacionado): relacionado is ArtigoAjuda =>
      Boolean(relacionado) && (!relacionado!.perfis || (user ? relacionado!.perfis.includes(user.perfil) : false)));

  return (
    <article className="ajuda-artigo">
      <div className="ajuda-artigo__voltar">
        <Link to="/ajuda" className="ajuda-voltar">
          <Icon name="chevron-left" size={16} />
          {traduzir("Voltar para a central de ajuda")}
        </Link>
      </div>

      <PageHeader
        title={traduzir(artigo.titulo)}
        subtitle={traduzir(artigo.resumo)}
        actions={
          <span className={`ajuda-etiqueta ajuda-etiqueta--${artigo.categoria}`}>
            <Icon name={ICONES[artigo.categoria]} size={15} />
            {traduzir(categoria?.rotulo ?? "")}
          </span>
        }
      />

      <div className="ajuda-artigo__meta">
        <span>
          <Icon name="clock" size={15} />
          {traduzir("{0} min de leitura", { 0: minutosDeLeitura(artigo) })}
        </span>
        <span>
          <Icon name="clipboard-list" size={15} />
          {traduzir(artigo.passos.length === 1 ? "1 passo" : "{0} passos", { 0: artigo.passos.length })}
        </span>
      </div>

      {artigo.imagem && (
        <figure className="ajuda-figura">
          <a href={artigo.imagem.src} target="_blank" rel="noreferrer" aria-label={traduzir("Abrir imagem em tamanho grande")}>
            <img src={artigo.imagem.src} alt={traduzir(artigo.imagem.alt)} width={1600} height={900} loading="eager" />
          </a>
          {artigo.imagem.legenda && <figcaption>{traduzir(artigo.imagem.legenda)}</figcaption>}
        </figure>
      )}

      <Card title={traduzir("Passo a passo")} className="ajuda-secao">
        <ol className="ajuda-passos">
          {artigo.passos.map((passo, indice) => (
            <li key={passo.titulo} className="ajuda-passo">
              <span className="ajuda-passo__numero" aria-hidden="true">{indice + 1}</span>
              <div>
                <h3>{traduzir(passo.titulo)}</h3>
                <p>{traduzir(passo.texto)}</p>
              </div>
            </li>
          ))}
        </ol>
      </Card>

      {artigo.dica && (
        <div className="ajuda-dica" role="note">
          <span className="ajuda-dica__icone" aria-hidden="true">
            <Icon name="info" size={20} />
          </span>
          <div>
            <strong>{traduzir("Dica")}</strong>
            <p>{traduzir(artigo.dica)}</p>
          </div>
        </div>
      )}

      {artigo.erros && artigo.erros.length > 0 && (
        <section className="ajuda-secao" aria-labelledby="ajuda-erros-titulo">
          <h2 id="ajuda-erros-titulo" className="ajuda-secao__titulo">{traduzir("Erros comuns")}</h2>
          <div className="ajuda-erros">
            {artigo.erros.map((erro) => (
              <details key={erro.pergunta} className="ajuda-erro">
                <summary>{traduzir(erro.pergunta)}</summary>
                <p>{traduzir(erro.resposta)}</p>
              </details>
            ))}
          </div>
        </section>
      )}

      {artigo.acao && (
        <div className="ajuda-acao">
          <LinkButton to={artigo.acao.para} icon={ICONES[artigo.categoria]}>
            {traduzir(artigo.acao.rotulo)}
          </LinkButton>
        </div>
      )}

      {relacionados.length > 0 && (
        <section className="ajuda-secao" aria-labelledby="ajuda-relacionados-titulo">
          <h2 id="ajuda-relacionados-titulo" className="ajuda-secao__titulo">{traduzir("Continue por aqui")}</h2>
          <div className="ajuda-relacionados">
            {relacionados.map((relacionado) => (
              <Link key={relacionado.slug} to={`/ajuda/${relacionado.slug}`} className="ajuda-relacionado">
                <Icon name="chevron-right" size={16} />
                <span>
                  <strong>{traduzir(relacionado.titulo)}</strong>
                  <small>{traduzir(relacionado.resumo)}</small>
                </span>
              </Link>
            ))}
          </div>
        </section>
      )}

      <div className="ajuda-suporte">
        <div>
          <strong>{traduzir("Ainda precisa de ajuda?")}</strong>
          <p>{traduzir("Fale com o suporte do EstoQ e informe a tela, o horário e o que você tentou fazer.")}</p>
        </div>
        <a className="btn btn--outline btn--raised" href="mailto:estoq.sistema@gmail.com">estoq.sistema@gmail.com</a>
      </div>
    </article>
  );
}

export function Ajuda() {
  const { user } = useAuth();
  const { slug } = useParams();
  const idioma = useIdiomaAtual();
  const [busca, setBusca] = useState("");
  const [categoria, setCategoria] = useState<"todas" | IdCategoria>("todas");

  const disponiveis = useMemo(() => artigosDoPerfil(user?.perfil), [user?.perfil]);
  const artigo = artigoPorSlug(slug);

  const filtrados = useMemo(() => {
    const termos = normalizar(busca).split(/\s+/).filter(Boolean);
    return disponiveis.filter((item) => {
      if (categoria !== "todas" && item.categoria !== categoria) return false;
      if (!termos.length) return true;
      const alvo = normalizar(textoDoArtigo(item));
      return termos.every((termo) => alvo.includes(termo));
    });
  }, [busca, categoria, disponiveis]);

  if (slug) {
    if (!artigo || !disponiveis.some((item) => item.slug === artigo.slug)) {
      return (
        <EmptyState
          title={traduzir("Este artigo não está disponível para o seu perfil")}
          text={traduzir("Volte para a central de ajuda e escolha um dos assuntos liberados para a sua conta.")}
          icon="help"
          action={<LinkButton to="/ajuda" variant="outline" icon="chevron-left">{traduzir("Voltar para a ajuda")}</LinkButton>}
        />
      );
    }
    return <Artigo artigo={artigo} />;
  }

  const contagemPorCategoria = (id: IdCategoria) =>
    disponiveis.filter((item) => item.categoria === id).length;

  return (
    <>
      <PageHeader
        title={traduzir("Central de ajuda")}
        subtitle={traduzir("Respostas curtas sobre o EstoQ, escritas para quem está na operação.")}
      />

      {idioma !== "pt-BR" && (
        <div className="ajuda-idioma" role="note">
          <Icon name="info" size={18} />
          <span>{traduzir("Os artigos da ajuda estão disponíveis em português (Brasil).")}</span>
        </div>
      )}

      <section className="ajuda-painel" aria-label={traduzir("Buscar e filtrar a ajuda")}>
        <div className="ajuda-busca">
          <Icon name="search" size={20} />
          <label htmlFor="ajuda-busca" className="visually-hidden">{traduzir("Buscar na ajuda")}</label>
          <input
            id="ajuda-busca"
            className="ajuda-busca__campo"
            type="search"
            value={busca}
            onChange={(evento) => setBusca(evento.target.value)}
            placeholder={traduzir("Buscar por assunto, tela ou dúvida…")}
            autoComplete="off"
          />
          {busca && (
            <button
              type="button"
              className="ajuda-busca__limpar"
              aria-label={traduzir("Limpar busca")}
              onClick={() => setBusca("")}
            >
              <Icon name="x" size={18} />
            </button>
          )}
        </div>

        <div className="ajuda-categorias" role="group" aria-label={traduzir("Filtrar por categoria")}>
          <button
            type="button"
            className="ajuda-categoria"
            aria-pressed={categoria === "todas"}
            onClick={() => setCategoria("todas")}
          >
            {traduzir("Todos os assuntos")}
            <span className="ajuda-categoria__contagem">{disponiveis.length}</span>
          </button>
          {CATEGORIAS.filter((item) => contagemPorCategoria(item.id) > 0).map((item) => (
            <button
              key={item.id}
              type="button"
              className="ajuda-categoria"
              aria-pressed={categoria === item.id}
              onClick={() => setCategoria(item.id)}
            >
              <Icon name={ICONES[item.id]} size={16} />
              {traduzir(item.rotulo)}
              <span className="ajuda-categoria__contagem">{contagemPorCategoria(item.id)}</span>
            </button>
          ))}
        </div>
      </section>

      <p className="ajuda-resultados" role="status" aria-live="polite">
        {busca
          ? traduzir(filtrados.length === 1 ? "1 artigo encontrado" : "{0} artigos encontrados", { 0: filtrados.length })
          : traduzir(filtrados.length === 1 ? "1 artigo disponível" : "{0} artigos disponíveis", { 0: filtrados.length })}
      </p>

      {filtrados.length > 0 ? (
        <div className="ajuda-grade">
          {filtrados.map((item) => <CartaoArtigo key={item.slug} artigo={item} />)}
        </div>
      ) : (
        <EmptyState
          title={traduzir("Nenhum artigo encontrado")}
          text={traduzir("Tente outro termo ou remova o filtro de categoria.")}
          icon="search"
          action={
            <button
              type="button"
              className="btn btn--outline btn--raised"
              onClick={() => { setBusca(""); setCategoria("todas"); }}
            >
              {traduzir("Limpar busca e filtros")}
            </button>
          }
        />
      )}

      <div className="ajuda-suporte">
        <div>
          <strong>{traduzir("Não encontrou o que precisava?")}</strong>
          <p>{traduzir("Fale com o suporte e conte o que aconteceu. Se possível, envie uma captura da tela.")}</p>
        </div>
        <a className="btn btn--outline btn--raised" href="mailto:estoq.sistema@gmail.com">estoq.sistema@gmail.com</a>
      </div>
    </>
  );
}
