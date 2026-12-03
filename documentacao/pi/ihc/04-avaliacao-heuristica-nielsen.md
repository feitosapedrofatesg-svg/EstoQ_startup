# 4. Aplicação das heurísticas de Nielsen (avaliação heurística)

> Requisito de IHC: **Aplicação das Heurísticas de Nielsen (Usabilidade)**
> Referência: NIELSEN, J. *10 usability heuristics for user interface design*. Nielsen Norman Group, 1994 (atualizado em 2024).

## 4.1 Método

| Item | Descrição |
|---|---|
| Técnica | Avaliação heurística por inspeção, com as 10 heurísticas de Nielsen |
| Avaliadores | A versão inicial foi preparada por inspeção de telas e do código. Em 03/12/2026, a revisão assistida para Pedro conferiu a lista abaixo. No mesmo dia, a revisão assistida de Lucas Mendes Lima (IHC) conferiu P1 a P9 na homologação já com a CR-009 e registrou P10 (seção 4.3.1). A avaliação individual de Ítalo é registrada separadamente. |
| Objeto | A inspeção inicial examinou `db057a5` (27/11/2026). A revisão para Pedro examinou `d2145ec` em homologação, com Chromium em desktop (1440 px) e uma verificação de navegação em tablet (768 px), além da consulta ao código e aos testes existentes. A revisão de Lucas examinou a homologação publicada a partir da branch `homologacao` (`9066666`, com a CR-009), no Google Chrome 158 em desktop Windows (janela de 1150 px), com uma conta de teste de perfil Cozinha. O código conferido foi o de `dev` no mesmo commit. |
| Tarefas | T1 a T5 (ver [modelagem de tarefas](02-modelagem-de-tarefas-e-projeto-de-dialogo.md)). Na revisão para Pedro, foram abertas as telas de login, cadastro, consumo, estoque, movimentações, balanço, relatórios, importação de nota, desperdício e catálogo. Nenhuma movimentação foi registrada nessa inspeção. Na revisão de Lucas, foram abertas as telas de login, cadastro, estoque, consumo, balanço, relatórios e importação de nota. Nenhum dado foi criado ou alterado. |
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
| P1 | Balanço físico | H4, H6 (e acessibilidade) | Cada linha da contagem tem um botão "OK" igual. Para quem usa leitor de tela, o nome do botão não identifica o produto. | **2** | Confirmado na inspeção de `ItensContagem.tsx`. A CR-009 propõe o nome acessível "Confirmar item &lt;produto&gt;". A correção ainda não está na versão examinada. Corrigido na homologação com a CR-009 (ver 4.3.1). |
| P2 | Login e Cadastro | H4 (e acessibilidade) | O formulário público não está dentro de uma região principal (`<main>`). | **1** | Confirmado no Chromium em `/login` e `/registro`: ambas as páginas têm zero regiões principais. A CR-009 cobre as duas rotas. Corrigido na homologação com a CR-009 (ver 4.3.1). |
| P3 | Consumo | H3 | Depois de confirmar, a tela não oferece uma ação de estorno. Uma contagem física pode reconciliar o saldo, mas não desfaz o lançamento original. | **2** | Confirmado na inspeção de `Consumo.tsx` e `ConsumoRapido.tsx`. A conferência prévia reduz o risco. Proposta futura: permitir estorno com trilha de auditoria. |
| P4 | Importação de nota / Catálogo | H2 | Se a descrição de origem for mantida, um produto novo pode receber o nome abreviado do fornecedor. | **1** | Confirmado na inspeção de `NotasFiscais.tsx`. O campo "Nome do novo produto" já permite trocar o nome durante a conferência. O Catálogo permite ajustar depois, para perfis autorizados. |
| P5 | Login (primeiro acesso) | H1 | Um acesso após ociosidade pode demorar se o servidor estiver inativo. | **2** | Sem reprodução controlada de partida a frio nesta revisão. O login trata indisponibilidade e o código do *keepalive* prevê ping a cada 10 minutos para o backend de produção. |
| P6 | Todas | H10 | As instruções ficam em textos no contexto dos campos e em estados vazios. Não foi encontrada central de ajuda para as tarefas T1 a T5. | **2** | Confirmado na inspeção do menu e das rotas. A proposta de uma central de ajuda continua aberta. |
| P7 | Consumo | H6, H7 | A busca exige dois toques e também dois cliques com mouse. A instrução menciona só o toque e deixa implícito como ativar a digitação pelo teclado. | **2** | Confirmado em desktop no Chromium. Após um clique o campo continua somente leitura, e após dois cliques fica editável. `TextoPorToque.tsx` também permite usar Enter. A sugestão é respeitar o toque duplo no tablet e oferecer a interação convencional com mouse e teclado. |
| P8 | Consumo | H4, H6 | Quando lista de produtos e histórico têm registros, os dois paginadores usam os mesmos nomes acessíveis ("Paginação da lista" e "Registros por página"). Ao navegar por regiões ou campos, fica difícil saber qual lista será afetada. | **2** | Confirmado comparando as duas instâncias e `Paginacao.tsx`. A sessão examinada mostrou um único paginador. Diferenciar cada controle pelo nome da lista. |
| P9 | Importação de nota | H3, H4 | O perfil Operacional pode abrir notas fiscais, mas o link "Voltar às movimentações" aponta para uma rota exclusiva da Administração. | **2** | Confirmado na inspeção cruzada de `NotasFiscais.tsx` e `App.tsx`. Para Operacional, voltar a "Entradas". |
| P10 | Acesso negado (Relatórios e Importação de nota com o perfil Cozinha) | H2, H4 (e acessibilidade) | O título "Esta área não está disponível para o seu perfil" é um parágrafo, e a página fica sem cabeçalho. A explicação cita Operacional, nutricionista e administrador, mas não o perfil Cozinha de quem vê a mensagem. O botão "Voltar à visão geral" leva ao Estoque. | **1** | Registrado na revisão de Lucas (4.3.1), em `AccessDenied` (`App.tsx`). Proposta: usar `<h1>` no título, citar o perfil de quem acessa e ajustar o texto do botão à tela inicial do perfil. |

### 4.3.1 Revisão de Lucas Mendes Lima (03/12/2026)

O roteiro seguiu a tabela acima, começando por P1 e P2. Cada achado foi classificado como **corrigido**, **ainda ocorre** ou **não verificado**.

| ID | Tela | Passos | Resultado observado | Evidência | Situação |
|---|---|---|---|---|:-:|
| P1 | Balanço físico | Abrir Balanço físico e procurar uma contagem em andamento. Conferir o botão de confirmação de cada linha no pacote publicado. | Todos os balanços listados estavam concluídos, por isso a tela não mostrou botões de contagem. No pacote publicado, o botão de cada linha recebe o nome acessível "Confirmar item &lt;produto&gt;". | `index-BWpmD9K-.js` da homologação; `ItensContagem.tsx` em `31a412c` | Corrigido |
| P2 | Login e Cadastro | Abrir `/login` e `/registro` e contar as regiões principais da página. | Cada página tem uma região principal (`<main class="login__panel">`), e o formulário fica dentro dela. | Consulta ao DOM no Chrome | Corrigido |
| P3 | Consumo | Abrir Consumo e procurar uma ação de estorno no formulário e no histórico do dia. | Não há ação de estorno. O histórico do dia estava vazio. O código do frontend não tem ocorrência de estorno. | `Consumo.tsx`, `ConsumoRapido.tsx` | Ainda ocorre |
| P4 | Importação de nota | Abrir `/notas-fiscais` com o perfil Cozinha. | A tela de acesso negado foi exibida (ver P10), e a conferência não pôde ser percorrida. O campo "Nome do novo produto" continua em `NotasFiscais.tsx`. | `NotasFiscais.tsx` | Não verificado |
| P5 | Login | Entrar com a conta de teste. | O botão "Entrar" mostrou o estado de carregamento por mais de 5 segundos antes de abrir o Estoque. Não houve medição controlada de partida a frio. | — | Não verificado |
| P6 | Todas | Abrir o menu do perfil Cozinha e procurar uma ajuda para as tarefas. | O menu tem Estoque, Consumo, Desperdício, Balanço físico e Catálogo, sem item de ajuda. `App.tsx` não tem rota de ajuda. | Menu lateral; `App.tsx` | Ainda ocorre |
| P7 | Consumo | Clicar uma vez em "Buscar produto" e depois dar dois cliques. | Após um clique, o campo continua somente leitura e não recebe foco. Após dois cliques, fica editável. A orientação continua "Toque duas vezes para digitar. Você também pode escolher pela categoria." | `TextoPorToque.tsx`, `ConsumoRapido.tsx` | Ainda ocorre |
| P8 | Consumo | Contar os paginadores da tela e conferir os nomes acessíveis. | A tela mostrou um paginador ("Paginação da lista", 30 produtos por página), porque o histórico do dia estava vazio. `Paginacao.tsx` mantém os nomes fixos "Paginação da lista" e "Registros por página" para qualquer lista. | `Paginacao.tsx`; pacote publicado | Ainda ocorre |
| P9 | Importação de nota | Conferir o destino de "Voltar às movimentações" no pacote publicado e a regra da rota em `App.tsx`. | O link aponta para `/movimentacoes`, rota liberada só para Administração. O perfil Operacional continua com acesso a `/notas-fiscais`. | `index-BWpmD9K-.js` da homologação; `App.tsx` | Ainda ocorre |
| P10 | Acesso negado | Com o perfil Cozinha, abrir `/relatorios` e `/notas-fiscais`. Depois, clicar em "Voltar à visão geral". | As duas rotas mostram "Esta área não está disponível para o seu perfil" sem cabeçalho na página. O texto cita Operacional, nutricionista e administrador. O botão leva ao Estoque. | `AccessDenied` em `App.tsx` | Novo achado |

**Resultado:** P1 e P2 estão corrigidos. P3, P6, P7, P8 e P9 ainda ocorrem. P4 e P5 ficaram sem verificação. P10 entrou na lista.

Também foi conferido que a tecla Escape fecha o menu lateral e devolve o foco ao botão "Abrir menu", como na revisão anterior.

**Limites desta revisão:** a conta de perfil Cozinha não acessa Relatórios nem Importação de nota. Por isso, P4 e P9 foram conferidos pelo código e pelo pacote publicado. Como nenhum dado foi criado, a contagem do balanço não foi aberta, e P1 foi confirmado pelo pacote publicado.

## 4.4 Síntese

| Severidade | Quantidade | Situação |
|---|:-:|---|
| 4 catástrofe | 0 | — |
| 3 grande | 0 | — |
| 2 pequeno | 7 (P1, P3, P5, P6, P7, P8, P9) | P1 corrigido pela CR-009 e confirmado na homologação. P5 ainda requer teste controlado. P3, P6, P7, P8 e P9 ainda ocorrem. |
| 1 cosmético | 3 (P2, P4, P10) | P2 corrigido pela CR-009 e confirmado na homologação. P4 tem edição de nome na conferência. P10 foi registrado na revisão de Lucas. |

Os problemas verificados receberam severidade 1 ou 2. A CR-009 cobre P1 e P2 no [registro de mudanças](../mcs/02-solicitacoes-de-mudanca.md). Na revisão de Lucas, as duas correções foram confirmadas na homologação: login e cadastro têm uma região principal, e o pacote publicado aplica o nome acessível "Confirmar item &lt;produto&gt;" aos botões da contagem.

No tablet emulado, a tecla Escape fechou o menu e devolveu o foco ao botão "Abrir menu". O comportamento observado mantém a navegação por teclado previsível.

**Limitação da revisão para Pedro (03/12/2026):** a inspeção assistida registrou os resultados que puderam ser conferidos no navegador ou no código. Ela não mede a facilidade de uso para cozinheiros, não verifica o comportamento do tema no Samsung Internet e não substitui as avaliações individuais de Lucas e Ítalo. Um teste com cozinheiros, tempos e erros nas tarefas T1 e T4 e questionário SUS continua como próximo passo.
