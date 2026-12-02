package com.estoq.business.notasFiscais;

import com.estoq.business.lotes.LoteDTO;
import java.math.BigDecimal;

public record EtiquetaNotaDTO(Long itemId, BigDecimal quantidadeRecebida, String unidadeRecebida, LoteDTO lote) { }
