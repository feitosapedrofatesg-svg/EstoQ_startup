package com.estoq.business.produtos;

import com.estoq.business.lotes.LoteDTO;
import com.estoq.business.lotes.LoteService;
import com.estoq.core.controllers.GenericController;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.bind.annotation.RequestParam;

import java.math.BigDecimal;
import java.util.List;

@RestController
@RequestMapping("/api/produtos")
public class ProdutoController extends GenericController<ProdutoDTO> {

    private final ProdutoService produtos;
    private final EstoqueService estoque;
    private final LoteService lotes;

    public ProdutoController(ProdutoService produtos, EstoqueService estoque, LoteService lotes) {
        super(produtos);
        this.produtos = produtos;
        this.estoque = estoque;
        this.lotes = lotes;
    }

    @GetMapping("/{id}/saldo")
    public BigDecimal saldo(@PathVariable Long id) {
        produtos.buscar(id);
        return estoque.obterSaldo(id);
    }

    @GetMapping(params = "ordenar")
    public org.springframework.http.ResponseEntity<org.springframework.data.domain.Page<ProdutoDTO>> tabela(
            @RequestParam(defaultValue = "") String q, @RequestParam(required = false) Long categoriaId,
            @RequestParam(required = false) UnidadeMedida unidade, @RequestParam(defaultValue = "ATIVOS") String ativo,
            @RequestParam(defaultValue = "TODOS") String saldo, @RequestParam String ordenar,
            @RequestParam(defaultValue = "asc") String direcao, @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "50") int size) {
        return org.springframework.http.ResponseEntity.ok(produtos.tabela(q, categoriaId, unidade, ativo, saldo, ordenar, direcao, page, size));
    }

    @GetMapping("/{id}/lotes-disponiveis")
    public List<LoteDTO> disponiveis(@PathVariable Long id) {
        produtos.buscar(id);
        return lotes.disponiveis(id);
    }

    @GetMapping("/estoque-baixo")
    public List<EstoqueDTO> baixo() {
        return estoque.listar(false, true);
    }
}
