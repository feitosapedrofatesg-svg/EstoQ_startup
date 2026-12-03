# Revisão individual de IHC — Ítalo Schimitel

> Complementa [04-avaliacao-heuristica-nielsen.md](04-avaliacao-heuristica-nielsen.md) com a inspeção individual realizada pelo *Product Owner* (PO) sobre a versão publicada em homologação.

## 1. Contexto da revisão

| Item | Registro |
|---|---|
| **Avaliador** | Ítalo Schimitel (*Product Owner*) |
| **Data** | 03/12/2026 |
| **Ambiente avaliado** | `https://estoq-homologacao.vercel.app` (versão `v1.0.0`, commit `9066666`) |
| **Dispositivo** | Computador (desktop) |
| **Escopo percorrido** | Todas as telas da aplicação (Login, Cadastro, Visão Geral, Estoque, Consumo, Desperdício, Movimentações, Importação de Nota Fiscal, Balanço Físico, Relatórios e CMV, Catálogo e Usuários) |

## 2. Verificação dos achados anteriores (P1 a P9)

Durante a navegação completa pelas telas no computador, o avaliador verificou os fluxos operacionais e gerenciais disponíveis na versão `v1.0.0` em homologação:

- **Achados de acessibilidade cobertos pela CR-009 (P1 e P2):** considerados atendidos na versão `v1.0.0` (PR #4 / commit `31a412c`), com os ajustes aplicados nos botões de confirmação da contagem do balanço físico e na região `<main>` de Login e Cadastro.
- **Demais itens listados na avaliação heurística (P3 a P9):** na navegação funcional realizada pelo computador, o avaliador considerou os fluxos operacionais atendidos e sem impedimentos perceptíveis para o uso esperado na entrega `v1.0.0`.
  - *Nota de rastreabilidade:* itens de escopo evolutivo ou de inspeção de leitor de tela/código sem alteração específica na `v1.0.0` (como estorno direto em Consumo, central de ajuda dedicada e refinamentos de teclado/paginação documentados em [04-avaliacao-heuristica-nielsen.md](04-avaliacao-heuristica-nielsen.md)) permanecem preservados na avaliação principal para acompanhamento futuro.

## 3. Novos problemas encontrados

Nenhum novo problema de usabilidade foi identificado nesta revisão pelo computador.

## 4. Limitações registradas

- A revisão foi executada exclusivamente em **computador (desktop)**; o comportamento tátil em tablet/celular e a leitura com leitor de tela não foram objeto desta rodada individual.
