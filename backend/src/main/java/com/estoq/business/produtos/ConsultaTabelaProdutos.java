package com.estoq.business.produtos;

import com.estoq.business.lotes.LoteModel;
import com.estoq.business.produtosAbertos.ProdutoAbertoModel;
import com.estoq.core.exceptions.FieldValidationException;
import com.estoq.core.helpers.HorarioOperacao;
import jakarta.persistence.EntityManager;
import jakarta.persistence.criteria.*;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.*;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.util.*;

/** Filtros e ordenação são aplicados no banco antes do recorte da página. */
@Repository
@RequiredArgsConstructor
public class ConsultaTabelaProdutos {
    private final EntityManager em;
    private final HorarioOperacao horario;

    public record Filtro(String q, Long categoriaId, UnidadeMedida unidade, String ativo,
            String situacao, String saldo, boolean abertos, boolean baixo, boolean catalogo) { }

    public Page<ProdutoModel> pagina(Filtro filtro, String ordenar, String direcao, int pagina, int tamanho) {
        validar(filtro, ordenar, direcao);
        var cb = em.getCriteriaBuilder();
        var consulta = cb.createQuery(ProdutoModel.class);
        var p = consulta.from(ProdutoModel.class);
        p.fetch("categoria", JoinType.LEFT);
        p.fetch("parametro", JoinType.LEFT);
        var campos = new Campos(cb, consulta, p);
        consulta.where(predicados(filtro, campos));
        Expression<?> campo = switch (ordenar) {
            case "id" -> p.get("id");
            case "produto" -> cb.lower(p.get("nome"));
            case "categoria" -> cb.lower(p.get("categoria").get("nome"));
            case "unidade" -> p.get("unidadeMedida");
            case "codigo" -> cb.lower(cb.coalesce(p.<String>get("codigoBarras"), ""));
            case "saldo" -> campos.saldo;
            case "valor" -> campos.somaLotes(true, false);
            case "minimo" -> cb.coalesce(campos.parametro.<BigDecimal>get("estoqueMinimo"), BigDecimal.ZERO);
            case "situacao" -> filtro.catalogo() ? p.get("ativo") : cb.<Integer>selectCase()
                    .when(campos.vencido, 0).when(campos.proximo, 1).when(campos.baixo, 2).when(campos.aberto, 3).otherwise(4);
            default -> throw new IllegalStateException();
        };
        consulta.orderBy("asc".equals(direcao) ? cb.asc(campo) : cb.desc(campo), cb.asc(p.get("id")));
        var pedido = PageRequest.of(Math.max(0, pagina), Math.clamp(tamanho, 1, 100));
        var linhas = em.createQuery(consulta).setFirstResult(Math.toIntExact(pedido.getOffset()))
                .setMaxResults(pedido.getPageSize()).getResultList();
        var contagem = cb.createQuery(Long.class);
        var raiz = contagem.from(ProdutoModel.class);
        contagem.select(cb.count(raiz)).where(predicados(filtro, new Campos(cb, contagem, raiz)));
        return new PageImpl<>(linhas, pedido, em.createQuery(contagem).getSingleResult());
    }

    public List<Long> ids(Filtro filtro) {
        var cb = em.getCriteriaBuilder();
        var consulta = cb.createQuery(Long.class);
        var p = consulta.from(ProdutoModel.class);
        consulta.select(p.get("id")).where(predicados(filtro, new Campos(cb, consulta, p)));
        return em.createQuery(consulta).getResultList();
    }

    private void validar(Filtro f, String ordenar, String direcao) {
        if (!Set.of("id", "produto", "categoria", "unidade", "codigo", "saldo", "valor", "minimo", "situacao").contains(ordenar))
            throw new FieldValidationException("ordenar", "Coluna de ordenação inválida.");
        if (!Set.of("asc", "desc").contains(direcao)) throw new FieldValidationException("direcao", "Direção de ordenação inválida.");
        if (!Set.of("TODOS", "ATIVOS", "INATIVOS").contains(f.ativo())) throw new FieldValidationException("ativo", "Situação inválida.");
        if (!Set.of("TODOS", "OK", "VENCIDO", "PROXIMO", "BAIXO", "ABERTO").contains(f.situacao()))
            throw new FieldValidationException("situacao", "Situação inválida.");
        if (!Set.of("TODOS", "POSITIVO", "ZERO", "NEGATIVO").contains(f.saldo())) throw new FieldValidationException("saldo", "Filtro de saldo inválido.");
    }

    private Predicate[] predicados(Filtro f, Campos c) {
        var cb = c.cb;
        var p = c.produto;
        var regras = new ArrayList<Predicate>();
        if (!"TODOS".equals(f.ativo())) regras.add(cb.equal(p.get("ativo"), "ATIVOS".equals(f.ativo())));
        if (f.categoriaId() != null) regras.add(cb.equal(p.get("categoria").get("id"), f.categoriaId()));
        if (f.unidade() != null) regras.add(cb.equal(p.get("unidadeMedida"), f.unidade()));
        if (f.q() != null && !f.q().isBlank()) {
            String termo = "%" + f.q().trim().toLowerCase(Locale.ROOT) + "%";
            var busca = new ArrayList<Predicate>(List.of(cb.like(cb.lower(p.get("nome")), termo), cb.like(cb.lower(p.get("categoria").get("nome")), termo)));
            if (f.catalogo()) busca.add(cb.like(cb.lower(p.get("codigoBarras")), termo));
            regras.add(cb.or(busca.toArray(Predicate[]::new)));
        }
        if (f.abertos()) regras.add(c.aberto);
        if (f.baixo()) regras.add(c.baixo);
        switch (f.situacao()) {
            case "VENCIDO" -> regras.add(c.vencido);
            case "PROXIMO" -> regras.add(c.proximo);
            case "BAIXO" -> regras.add(c.baixo);
            case "ABERTO" -> regras.add(c.aberto);
            case "OK" -> regras.add(cb.not(cb.or(c.vencido, c.proximo, c.baixo, c.aberto)));
        }
        switch (f.saldo()) {
            case "POSITIVO" -> regras.add(cb.gt(c.saldo, BigDecimal.ZERO));
            case "ZERO" -> regras.add(cb.equal(c.saldo, BigDecimal.ZERO));
            case "NEGATIVO" -> regras.add(cb.lt(c.saldo, BigDecimal.ZERO));
        }
        return regras.toArray(Predicate[]::new);
    }

    private final class Campos {
        final CriteriaBuilder cb;
        final CriteriaQuery<?> consulta;
        final Root<ProdutoModel> produto;
        final Join<Object, Object> parametro;
        final Expression<BigDecimal> saldo;
        final Predicate vencido, proximo, aberto, baixo;

        Campos(CriteriaBuilder cb, CriteriaQuery<?> consulta, Root<ProdutoModel> produto) {
            this.cb = cb; this.consulta = consulta; this.produto = produto;
            this.parametro = produto.join("parametro", JoinType.LEFT);
            saldo = somaLotes(false, false);
            baixo = cb.and(cb.isNotNull(parametro.get("estoqueMinimo")), cb.lt(somaLotes(false, true), parametro.<BigDecimal>get("estoqueMinimo")));
            var abertura = consulta.subquery(Long.class);
            var a = abertura.from(ProdutoAbertoModel.class);
            abertura.select(a.get("id")).where(cb.equal(a.get("lote").get("produto"), produto), cb.isTrue(a.get("ativo")), cb.isFalse(a.get("finalizado")));
            aberto = cb.exists(abertura);
            vencido = vencimento(false);
            proximo = vencimento(true);
        }

        Expression<BigDecimal> somaLotes(boolean valor, boolean disponivel) {
            var soma = consulta.subquery(BigDecimal.class);
            var l = soma.from(LoteModel.class);
            var regras = new ArrayList<Predicate>(List.of(cb.equal(l.get("produto"), produto), cb.isTrue(l.get("ativo"))));
            if (disponivel) {
                regras.add(cb.gt(l.get("quantidadeAtual"), BigDecimal.ZERO));
                regras.add(cb.or(cb.isNull(l.get("dataValidade")), cb.greaterThanOrEqualTo(l.get("dataValidade"), horario.hoje())));
            }
            Expression<BigDecimal> quantidade = l.get("quantidadeAtual");
            soma.select(cb.sum(valor ? cb.prod(quantidade, l.<BigDecimal>get("precoUnitario")) : quantidade)).where(regras.toArray(Predicate[]::new));
            return cb.coalesce(soma, BigDecimal.ZERO);
        }

        Predicate vencimento(boolean proximo) {
            var existe = consulta.subquery(Long.class);
            var l = existe.from(LoteModel.class);
            var regras = new ArrayList<Predicate>(List.of(cb.equal(l.get("produto"), produto), cb.isTrue(l.get("ativo")), cb.gt(l.get("quantidadeAtual"), BigDecimal.ZERO)));
            if (proximo) {
                regras.add(cb.isTrue(parametro.get("ativo")));
                regras.add(cb.greaterThanOrEqualTo(l.get("dataValidade"), horario.hoje()));
                var hcb = (org.hibernate.query.criteria.HibernateCriteriaBuilder) cb;
                var limite = hcb.addDuration(horario.hoje(), hcb.durationScaled(parametro.<Integer>get("diasAlertaVencimento"),
                        hcb.duration(1, org.hibernate.query.common.TemporalUnit.DAY)));
                regras.add(cb.lessThanOrEqualTo(l.get("dataValidade"), limite));
            } else regras.add(cb.lessThan(l.get("dataValidade"), horario.hoje()));
            existe.select(l.get("id")).where(regras.toArray(Predicate[]::new));
            return cb.exists(existe);
        }
    }
}
