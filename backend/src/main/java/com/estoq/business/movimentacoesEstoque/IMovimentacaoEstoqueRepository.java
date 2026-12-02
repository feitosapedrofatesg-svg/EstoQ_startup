package com.estoq.business.movimentacoesEstoque;


import com.estoq.business.ajustes.AjusteModel;
import com.estoq.business.consumos.ConsumoModel;
import com.estoq.business.entradas.EntradaModel;
import com.estoq.core.repositories.IGenericRepository;

import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.Query;

import java.time.LocalDateTime;
import java.util.List;

public interface IMovimentacaoEstoqueRepository extends IGenericRepository<MovimentacaoEstoqueModel> {

        @EntityGraph(attributePaths = { "lote", "lote.produto", "lote.produto.parametro" })
        @Query("select m from EntradaModel m where m.id in :ids and m.restauranteId=:restauranteId")
        List<EntradaModel> entradasParaEtiquetas(List<Long> ids, Long restauranteId);

        @EntityGraph(attributePaths = { "produto", "lote", "usuario", "produtoAberto" })
        @Query("select e from EntradaModel e where e.dataHora < :corte order by e.dataHora, e.id")
        List<EntradaModel> entradasAntesDe(LocalDateTime corte);

        @EntityGraph(attributePaths = { "produto", "lote", "usuario", "produtoAberto" })
        @Query("select c from ConsumoModel c where c.dataHora < :corte order by c.dataHora, c.id")
        List<ConsumoModel> consumosAntesDe(LocalDateTime corte);

        @EntityGraph(attributePaths = { "produto", "lote", "usuario", "produtoAberto" })
        @Query("select m from MovimentacaoEstoqueModel m where "
                        + "(m.tipo=com.estoq.business.movimentacoesEstoque.TipoMovimentacao.DESPERDICIO or "
                        + "(m.tipo=com.estoq.business.movimentacoesEstoque.TipoMovimentacao.AJUSTE "
                        + "and m.itemBalanco is not null and m.quantidadePosterior<m.quantidadeAnterior)) "
                        + "and m.dataHora < :corte order by m.dataHora, m.id")
        List<MovimentacaoEstoqueModel> desperdiciosAntesDe(LocalDateTime corte);

        @EntityGraph(attributePaths = { "lote", "produto" })
        @Query("select e from EntradaModel e where e.dataHora >= :inicio and e.dataHora < :fim")
        List<EntradaModel> entradasEntre(LocalDateTime inicio, LocalDateTime fim);

        @EntityGraph(attributePaths = { "lote", "produto" })
        @Query("select c from ConsumoModel c where c.dataHora >= :inicio and c.dataHora < :fim")
        List<ConsumoModel> consumosEntre(LocalDateTime inicio, LocalDateTime fim);

        @EntityGraph(attributePaths = { "lote", "produto" })
        @Query("select m from MovimentacaoEstoqueModel m where "
                        + "(m.tipo=com.estoq.business.movimentacoesEstoque.TipoMovimentacao.DESPERDICIO or "
                        + "(m.tipo=com.estoq.business.movimentacoesEstoque.TipoMovimentacao.AJUSTE "
                        + "and m.itemBalanco is not null and m.quantidadePosterior<m.quantidadeAnterior)) "
                        + "and m.dataHora >= :inicio and m.dataHora < :fim")
        List<MovimentacaoEstoqueModel> desperdiciosEntre(LocalDateTime inicio, LocalDateTime fim);

        @EntityGraph(attributePaths = { "lote" })
        @Query("select a from AjusteModel a where a.itemBalanco is not null "
                        + "and a.quantidadePosterior>a.quantidadeAnterior "
                        + "and a.dataHora >= :inicio and a.dataHora < :fim")
        List<AjusteModel> ajustesPositivosEntre(LocalDateTime inicio, LocalDateTime fim);

        @EntityGraph(attributePaths = { "produto", "lote", "usuario", "produtoAberto", "itemBalanco" })
        @Query("select m from MovimentacaoEstoqueModel m left join m.itemBalanco i "
                        + "where (:produtoId is null or m.produto.id=:produtoId) "
                        + "and (:loteId is null or m.lote.id=:loteId) "
                        + "and (:usuarioId is null "
                        + "or (m.tipo<>com.estoq.business.movimentacoesEstoque.TipoMovimentacao.AJUSTE and m.usuario.id=:usuarioId) "
                        + "or (m.tipo=com.estoq.business.movimentacoesEstoque.TipoMovimentacao.AJUSTE and i.usuarioContagemId=:usuarioId)) "
                        + "and (:tipo is null or m.tipo=:tipo) "
                        + "and m.dataHora>=:inicio and m.dataHora<:fim "
                        + "order by m.dataHora,m.id")
        List<MovimentacaoEstoqueModel> consultar(Long produtoId, Long loteId, Long usuarioId, TipoMovimentacao tipo,
                        LocalDateTime inicio, LocalDateTime fim);
}
