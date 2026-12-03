# 4. Aplicação das heurísticas de Nielsen (avaliação heurística)

> Requisito de IHC: **Aplicação das Heurísticas de Nielsen (Usabilidade)**
> Referência: NIELSEN, J. *10 usability heuristics for user interface design*. Nielsen Norman Group, 1994 (atualizado em 2024).

## 4.1 Método

| Item | Descrição |
|---|---|
| Técnica | Avaliação heurística por inspeção, com as 10 heurísticas de Nielsen |
| Avaliadores | A versão inicial foi preparada por inspeção de telas e do código. Em 03/12/2026, a revisão assistida para Pedro conferiu a lista abaixo. As avaliações individuais de Lucas e Ítalo continuam pendentes de registro nesta seção. |
| Objeto | A inspeção inicial examinou `db057a5` (27/11/2026). A revisão examinou `d2145ec` em homologação, com Chromium em desktop (1440 px) e uma verificação de navegação em tablet (768 px), além da consulta ao código e aos testes existentes. |
| Tarefas | T1 a T5 (ver [modelagem de tarefas](02-modelagem-de-tarefas-e-projeto-de-dialogo.md)). Na revisão de 03/12, foram abertas as telas de login, cadastro, consumo, estoque, movimentações, balanço, relatórios, importação de nota, desperdício e catálogo. Nenhuma movimentação foi registrada nessa inspeção. |
| Escala de severidade (Nielsen) | **0** não é problema · **1** cosmético · **2** pequeno · **3** grande · **4** catástrofe |

## 4.2 Como cada heurística foi aplicada no projeto

| # | Heurística | Onde aparece no EstoQ (evidência) |
|---|---|---|
| H1 | **Visibilidade do estado do sistema** | Selos "Disponível: X kg", "Sem saldo", "Vencido"; barra de progresso "1 de 3 itens contados" no balanço; avisos "Contagem salva" / "Contagem não salva"; botão com estado de carregamento (`aria-busy`); contador "2 produtos selecionados" no consumo; sino com alertas pendentes |
| H2 | **Correspondência entre o sistema e o mundo real** | Linguagem da cozinha: "Abrir embalagem", "Registrar consumo", "Excluir do estoque", motivos "Deterioração" e "Sobra não aproveitada"; entrada **por embalagem** ("2 sacos de 5 kg = 10 kg"); quantidades em kg/un como na cozinha |
| H3 | **Controle e liberdade do usuário** | "Voltar para editar" na conferência do consumo; "Cancelar" e "Fechar janela" (✕ e tecla Esc) em todas as janelas; "Remover" item selecionado; filtros e período editáveis; rascunho de contagem preservado se outro aparelho alterar o balanço |
| H4 | **Consistência e padrões** | Componentes compartilhados de botão, campo, janela e tabela; ações como "Registrar entrada" e "Novo balanço" no cabeçalho; menu lateral recolhível; datas dd/mm/aaaa e valores R$ no idioma pt-BR |
| H5 | **Prevenção de erros** | Conferência obrigatória antes de gravar o consumo; quantidade limitada ao saldo disponível; lotes vencidos fora do saldo; nota fiscal só altera o estoque após marcar "Conferi os itens, os descontos e os custos rateados"; confirmação para "Aceitar saldo do sistema" e "Excluir do estoque"; bloqueio otimista impede sobrescrever o trabalho de outro usuário |
| H6 | **Reconhecimento em vez de memorização** | Cartões com nome, categoria e saldo do produto; chips de categoria; busca com sugestões (nunca é preciso decorar código); menu mostra só as funções do perfil |
| H7 | **Flexibilidade e eficiência de uso** | Atalhos +0,1 / +0,5 / +1 kg; seleção de vários itens em uma única gravação; importação de nota fiscal (XML, PDF ou foto) em vez de digitar item a item; "Aceitar saldo do sistema" para itens não contados; instalação como aplicativo (PWA) no tablet |
| H8 | **Estética e design minimalista** | Cada tela tem um título, um subtítulo de uma linha e uma ação principal; a cozinha não vê CMV, usuários nem catálogo; indicadores resumidos no topo e detalhes em tabelas abaixo |
| H9 | **Ajudar a reconhecer, diagnosticar e recuperar erros** | Mensagens específicas: "Informe uma quantidade maior que zero.", "As senhas não conferem.", "Esta contagem mudou em outra sessão." com o botão "Recarregar contagem"; o login anuncia erros com `role="alert"` |
| H10 | **Ajuda e documentação** | Textos de orientação nos campos ("Toque duas vezes para digitar. Você também pode escolher pela categoria."; "Depois de criar, use 'Iniciar contagem'..."); estados vazios explicam o próximo passo ("Use o botão Registrar entrada para lançar compras..."); páginas públicas Sobre, Termos e Privacidade |

## 4.3 Problemas encontrados

| ID | Tela | Heurística violada | Problema | Severidade | Tratamento |
|---|---|---|---|:-:|---|
| P1 | Balanço físico | H4, H6 (e acessibilidade) | Cada linha da contagem tem um botão "OK" igual. Para quem usa leitor de tela, o nome do botão não identifica o produto. | **2** | Confirmado na inspeção de `ItensContagem.tsx`. A CR-009 propõe o nome acessível "Confirmar item &lt;produto&gt;". A correção ainda não está na versão examinada. |
| P2 | Login e Cadastro | H4 (e acessibilidade) | O formulário público não está dentro de uma região principal (`<main>`). | **1** | Confirmado no Chromium em `/login` e `/registro`: ambas as páginas têm zero regiões principais. A CR-009 cobre as duas rotas. |
| P3 | Consumo | H3 | Depois de confirmar, a tela não oferece uma ação de estorno. Uma contagem física pode reconciliar o saldo, mas não desfaz o lançamento original. | **2** | Confirmado na inspeção de `Consumo.tsx` e `ConsumoRapido.tsx`. A conferência prévia reduz o risco. Proposta futura: permitir estorno com trilha de auditoria. |
| P4 | Importação de nota / Catálogo | H2 | Se a descrição de origem for mantida, um produto novo pode receber o nome abreviado do fornecedor. | **1** | Confirmado na inspeção de `NotasFiscais.tsx`. O campo "Nome do novo produto" já permite trocar o nome durante a conferência. O Catálogo permite ajustar depois, para perfis autorizados. |
| P5 | Login (primeiro acesso) | H1 | Um acesso após ociosidade pode demorar se o servidor estiver inativo. | **2** | Sem reprodução controlada de partida a frio nesta revisão. O login trata indisponibilidade e o código do *keepalive* prevê ping a cada 10 minutos para o backend de produção. |
| P6 | Todas | H10 | As instruções ficam em textos no contexto dos campos e em estados vazios. Não foi encontrada central de ajuda para as tarefas T1 a T5. | **2** | Confirmado na inspeção do menu e das rotas. A proposta de uma central de ajuda continua aberta. |
| P7 | Consumo | H6, H7 | A busca exige dois toques e também dois cliques com mouse. A instrução menciona só o toque e deixa implícito como ativar a digitação pelo teclado. | **2** | Confirmado em desktop no Chromium. Após um clique o campo continua somente leitura, e após dois cliques fica editável. `TextoPorToque.tsx` também permite usar Enter. A sugestão é respeitar o toque duplo no tablet e oferecer a interação convencional com mouse e teclado. |
| P8 | Consumo | H4, H6 | Quando lista de produtos e histórico têm registros, os dois paginadores usam os mesmos nomes acessíveis ("Paginação da lista" e "Registros por página"). Ao navegar por regiões ou campos, fica difícil saber qual lista será afetada. | **2** | Confirmado comparando as duas instâncias e `Paginacao.tsx`. A sessão examinada mostrou um único paginador. Diferenciar cada controle pelo nome da lista. |
| P9 | Importação de nota | H3, H4 | O perfil Operacional pode abrir notas fiscais, mas o link "Voltar às movimentações" aponta para uma rota exclusiva da Administração. | **2** | Confirmado na inspeção cruzada de `NotasFiscais.tsx` e `App.tsx`. Para Operacional, voltar a "Entradas". |

## 4.4 Síntese

| Severidade | Quantidade | Situação |
|---|:-:|---|
| 4 catástrofe | 0 | — |
| 3 grande | 0 | — |
| 2 pequeno | 7 (P1, P3, P5, P6, P7, P8, P9) | P1 coberto pela proposta CR-009. P5 ainda requer teste controlado. Os demais seguem documentados acima. |
| 1 cosmético | 2 (P2, P4) | P2 coberto pela proposta CR-009. P4 tem edição de nome na conferência. |

Os problemas verificados nesta revisão receberam severidade 1 ou 2. A CR-009 cobre P1 e P2 no [registro de mudanças](../mcs/02-solicitacoes-de-mudanca.md). A confirmação da correção depende de aplicar o patch e repetir as verificações de nomes dos botões e da região principal.

No tablet emulado, a tecla Escape fechou o menu e devolveu o foco ao botão "Abrir menu". O comportamento observado mantém a navegação por teclado previsível.

**Limitação da rodada de 03/12/2026:** a inspeção assistida registrou os resultados que puderam ser conferidos no navegador ou no código. Ela não mede a facilidade de uso para cozinheiros, não verifica o comportamento do tema no Samsung Internet e não substitui as avaliações individuais de Lucas e Ítalo. Um teste com cozinheiros, tempos e erros nas tarefas T1 e T4 e questionário SUS continua como próximo passo.
