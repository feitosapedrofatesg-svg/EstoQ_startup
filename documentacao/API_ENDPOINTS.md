# Contrato de API do EstoQ

Revisão: **12/10/2026**, conferida nos controllers, DTOs e `SecurityConfig` até
as entregas de consumo conjunto desta revisão. Base local: `http://localhost:8083`; no site, use caminhos relativos
`/api` pelo proxy da Vercel. A autorização efetiva está no backend.

## Autenticação e formatos

1. `GET /api/auth/csrf` retorna `{token, headerName}` e disponibiliza cookie de sessão.
2. `POST /api/auth/login` recebe `{email, senha}` e o header CSRF. Retorna `{id, nome, email, perfil, restauranteNome, restauranteId}`.
3. Consulte CSRF novamente após login, pois o token é rotacionado.
4. Envie cookie e token atual nas operações POST/PUT/DELETE. Login e registro também exigem CSRF.
5. `GET /api/auth/me` recupera a identidade; `POST /api/auth/logout` encerra a sessão e retorna 204.

Perfis: ADMIN, COZINHA, OPERACIONAL, NUTRICIONISTA e PLATAFORMA. O restaurante vem da sessão;
não há parâmetro público para consultar arbitrariamente outra loja. PLATAFORMA
não recebe acesso irrestrito às rotas operacionais do restaurante.

Datas sem horário: `YYYY-MM-DD`. Horários de eventos: ISO `LocalDateTime` em UTC,
atualmente **sem offset** no JSON. O cliente deve interpretar esse contrato como
UTC e converter para exibição local. Decimais seguem os DTOs `BigDecimal`.
As consultas de movimentações recebem `LocalDateTime`; as de relatórios recebem
`LocalDate`. Não confundir os dois contratos de filtro.

Erros: 400 para payload inválido, 401 para ausência/sessão inválida, 403 para
perfil/CSRF, 404 para recurso não encontrado, 409 para conflito de versão/estado
e 429 para excesso de tentativas de login. Validações de negócio podem retornar
422, conforme a exceção. O corpo padronizado é `ErrorResponse`.

## Registro e plataforma

| Método | Rota | Permissão / dados |
| --- | --- | --- |
| POST | `/api/registro` | Público com CSRF; `{nomeLoja, nomeResponsavel, email, senha}`. Cria restaurante, ADMIN, categorias e configurações; não cria estoque. |
| GET | `/api/plataforma/restaurantes` | PLATAFORMA; lista restaurantes. |
| PUT | `/api/plataforma/restaurantes/{id}` | PLATAFORMA; `{ativo}` suspende/reativa. |
| POST | `/api/plataforma/restaurantes/{id}/redefinir-admin` | PLATAFORMA; `{senha}`. |

## Cadastros e paginação

Categorias, produtos, usuários e parâmetros de estoque usam CRUD conforme seus
controllers. Rotas genéricas: GET/POST na coleção, GET/PUT/DELETE em `/{id}`.
DELETE cadastral é desativação lógica. Atualização envia a versão consultada.

| Coleção | Leitura | Escrita | Campos principais |
| --- | --- | --- | --- |
| `/api/categorias` | ADMIN/COZINHA | ADMIN | `nome, descricao`. |
| `/api/produtos` | ADMIN/COZINHA | ADMIN | `nome, unidadeMedida, categoriaId, codigoBarras`. |
| `/api/usuarios` | ADMIN | ADMIN | `nome, email, perfil, senha` na criação; `ativo, version` na atualização. Senha nunca é retornada. |
| `/api/parametros-estoque` | ADMIN | ADMIN | `produtoId, tempoReposicaoDias, periodoAnaliseDias, consumoMedioDiario, estoqueMinimo, estoqueMedio, estoqueMaximo, diasAlertaVencimento`. |

Listas paginadas aceitam `page`, `size`, `sort` e busca `q`; limite de página
configurado: 100. Resposta inclui `content`, `number`, `size`, `totalPages` e
`totalElements`. Quando precisa de todos os registros, o frontend percorre as
páginas; não resolve o limite pedindo uma página arbitrariamente enorme.

Unidades: `KG`, `G`, `L`, `ML`, `UN`. Produtos podem ter múltiplos lotes.
Consulta auxiliar ADMIN: `GET /api/parametros-estoque/por-produto/{produtoId}`.

Cada produto novo recebe parâmetros com mínimo/médio/máximo em 3 na unidade de
cadastro. Os níveis continuam editáveis, respeitando mínimo ≤ médio ≤ máximo;
mínimo zero desativa o alerta de estoque baixo. A V9 atualiza uma única vez os
mínimos antigos zerados, preservando os personalizados e elevando os demais
níveis somente quando necessário. Um zero escolhido após a V9 é preservado.

## Estoque e lotes

| Método | Rota | Permissão / notas |
| --- | --- | --- |
| GET | `/api/estoque` | ADMIN/COZINHA; `somenteAbertos`, `somenteBaixo`. |
| GET | `/api/produtos/{id}/saldo` | ADMIN/COZINHA; saldo derivado. |
| GET | `/api/produtos/{id}/lotes-disponiveis` | ADMIN/COZINHA; lotes para consumo. |
| GET | `/api/produtos/estoque-baixo` | ADMIN/COZINHA. |
| GET | `/api/lotes` | ADMIN/COZINHA; filtro `produtoId`. |
| GET | `/api/lotes/{id}` | ADMIN/COZINHA. |
| GET | `/api/lotes/vencidos` | ADMIN/COZINHA. |
| GET | `/api/lotes/proximos-vencimento` | ADMIN/COZINHA. |

`EstoqueDTO` expõe `produtoId`, nome/categoria/unidade, `saldoAtual`,
`saldoDisponivelConsumo`, `valorEstoque`, mínimo/médio/máximo,
`abaixoDoMinimo` e `possuiItensAbertos`. Saldo físico inclui vencidos presentes;
saldo disponível para consumo não inclui. Não somar o restante aberto novamente.

`LoteDTO` inclui ID, versão, código, produto, quantidades, datas, preço,
`vencido`, `disponivel` e dias para vencimento. Envie `versionLote` quando
operar sobre o lote selecionado para detectar alterações concorrentes.

## Movimentações e embalagens abertas

| Método | Rota | Permissão / corpo |
| --- | --- | --- |
| GET | `/api/movimentacoes` | ADMIN/COZINHA; `produtoId, loteId, usuarioId, tipo, inicio, fim`. Mais recentes primeiro. |
| POST | `/api/entradas` | ADMIN/OPERACIONAL; `{produtoId, quantidade, valorTotalPago, unidadeCompra, dataValidade?, observacao?, semCusto?}`. |
| POST | `/api/consumos` | ADMIN/COZINHA; `{produtoId, loteId?, quantidade, versionLote?, observacao?}`. |
| POST | `/api/consumos/lote` | ADMIN/COZINHA; `{chave: UUID, itens: [{produtoId, loteId?, quantidade, versionLote?, observacao?}]}`. |
| POST | `/api/desperdicios` | ADMIN/COZINHA; `{produtoId, loteId?, quantidade, motivo, descricaoMotivo?, versionLote?, observacao?}`. |
| GET | `/api/produtos-abertos` | ADMIN/COZINHA; `produtoId, finalizado`. Última movimentação/abertura mais recente primeiro. |
| GET | `/api/produtos-abertos/{id}` | ADMIN/COZINHA. |
| POST | `/api/produtos-abertos/abrir` | ADMIN/COZINHA; `{produtoId, loteId, quantidadeDaEmbalagem, quantoUsouAgora, versionLote?, observacao?}`. |
| POST | `/api/produtos-abertos/{id}/consumir` | ADMIN/COZINHA; `{quantidade, version?, versionLote?, observacao?}`. |
| POST | `/api/produtos-abertos/{id}/desperdicar` | ADMIN/COZINHA; mesmos campos de quantidade/versões/observação. |

Movimentos incluem `usuarioId` e `usuarioNome` (nome atual do responsável no
cadastro). O filtro `usuarioId` combina com produto, lote, tipo e período,
inclusive para usuários inativos, sempre no restaurante da sessão. A tela
Movimentações é exclusiva do ADMIN; consulta a equipe em `/api/usuarios` com
paginação e mantém a seleção na URL como `?usuario=ID`. Usuário sem registros
ou de outro restaurante não retorna movimentos. Datas locais podem ser enviadas
como `dataInicio`/`dataFim`, sem misturar com `inicio`/`fim` em UTC.

Na tabela da tela, os menus de coluna filtram Produto, Lote e Motivo no resultado
do período já retornado e permitem ordenar por data, tipo, produto, lote,
quantidade, valor, motivo e usuário. Tipo e usuário usam os mesmos parâmetros
`tipo` e `usuarioId` desta rota. A consulta da API continua mais recente primeiro;
filtros e ordenação da tabela não alteram o contrato nem os dados armazenados.

Tipos de movimento: ENTRADA, CONSUMO, DESPERDICIO e AJUSTE. A abertura sem uso
não cria um tipo ABERTURA no histórico. Motivos: VENCIMENTO, DETERIORACAO,
PREPARO_INCORRETO, SOBRA_NAO_APROVEITADA e OUTRO.

Respostas de registro usam `MovimentacaoResultadoDTO`: produto, saldo e movimentos
com quantidades anterior/posterior, delta e horário. Entrada gratuita exige
`semCusto=true`; essa flag não aceita valor pago positivo. Validade é opcional.
Déficit de balanço aplicado aparece como desperdício sem duplicar o movimento.

### Confirmação conjunta de consumo

O novo endpoint recebe de 1 a 500 produtos, sem produto repetido. Quantidades
positivas aceitam até três casas decimais. Todos os itens são gravados na mesma
transação: saldo insuficiente, lote inválido ou conflito desfazem a confirmação
inteira. A mensagem identifica o produto que precisa de revisão.

A resposta é `{estoque: EstoqueDTO[], movimentacoes: MovimentacaoDTO[]}`. Cada
movimentação também expõe `unidadeMedida`, inclusive na consulta do histórico;
essa adição permite imprimir quantidades sem presumir uma unidade.

A chave UUID pertence ao restaurante da sessão e fica persistida pela migração
V7. Reenviar a mesma chave e os mesmos itens recupera a resposta original, sem
uma nova baixa. Reutilizar a chave com conteúdo diferente retorna 409. O cliente
mantém a chave e o retrato dos itens quando não recebe uma resposta conclusiva.
Cada nova confirmação independente recebe uma chave nova.

O endpoint individual continua disponível. A impressão é feita no navegador,
sem outro endpoint de PDF e sem gravar consumo.

## Balanços e versões obrigatórias

| Método | Rota | Permissão / corpo |
| --- | --- | --- |
| GET | `/api/balancos` | ADMIN/COZINHA; lista com itens. |
| GET | `/api/balancos/{id}` | ADMIN/COZINHA; estado atual. |
| GET | `/api/balancos/proximo` | ADMIN/COZINHA/NUTRICIONISTA; lista de configurações de agendamento. |
| POST | `/api/balancos` | ADMIN/COZINHA; `{tipo: "GERAL"}` ou `{tipo: "PARCIAL", categorias: [1,2]}`. Corpo ausente cria GERAL. |
| POST | `/api/balancos/{id}/iniciar` | ADMIN/COZINHA; `{version}`. |
| PUT | `/api/balancos/{id}/itens/{itemId}/contagem` | ADMIN/COZINHA; `{quantidadeFisica, version}` do item. |
| POST | `/api/balancos/{id}/contagens/sistema` | ADMIN/COZINHA; `{version}` do balanço. Preenche somente itens sem contagem com o saldo do sistema; não sobrescreve contagens salvas. |
| POST | `/api/balancos/{id}/confirmar` | ADMIN; versão do balanço e versões de todos os itens. |
| POST | `/api/balancos/{id}/gerar-ajustes` | ADMIN; `{version}` do balanço. |

Exemplo de conclusão (IDs/versões fictícios, sempre obtidos da leitura atual):

```json
{"version": 1, "itens": [{"id": 101, "version": 2}, {"id": 102, "version": 1}]}
```

O conjunto precisa corresponder aos itens completos do balanço, todos contados.
Se o balanço em andamento tiver **0 itens**, o ADMIN pode encerrá-lo enviando
`{version, itens: []}`. Na tela, **Finalizar sem itens** exige confirmação
explícita; não cria contagens ou movimentações de estoque.
Em um balanço zerado, `POST /contagens/sistema` registra explicitamente o saldo
do sistema nos itens ainda sem contagem; isso evita que um campo apenas exibido
como `0` seja tratado como contado. `BalancoDTO` e cada `ItemBalancoDTO` incluem
`version`. Gravações bloqueiam o balanço pai e validam estado. Versão antiga: 409.
Campo obrigatório ausente: 400.
Não gravar contagem em CONCLUIDO; não há rota de reabertura. Ajustes são idempotentes.

Configuração, apenas ADMIN: GET/POST `/api/configuracoes-balanco` e
PUT/DELETE `/api/configuracoes-balanco/{id}`. Campos: `periodicidade`,
`diaExecucao`, `proximaExecucao`, ID/versão na atualização. Periodicidades:
DIARIA, SEMANAL, MENSAL. Confirmar balanço avança o agendamento vencido.

## Alertas e SSE

| Método | Rota | Permissão / resposta |
| --- | --- | --- |
| GET | `/api/alertas` | ADMIN/COZINHA; filtro `visualizado`, destino do perfil. |
| GET | `/api/alertas/abertos` | ADMIN/COZINHA; quantidade não vista. |
| PUT | `/api/alertas/{id}/visualizado` | ADMIN/COZINHA; marca visto. |
| GET | `/api/sincronizacao/eventos` | ADMIN/COZINHA/NUTRICIONISTA; SSE autenticado. |

O agendamento vencido é avaliado nas consultas autenticadas de alertas,
sem duplicar o aviso da data/perfil ou reabrir um aviso visto.
SSE: `conectado`, `heartbeat` e `alteracao` com `{grupos:[...]}` após commit.
A conexão tem duração de um minuto; heartbeat a cada dez segundos. Não transmite
registros de estoque nem dados de outro restaurante. O header
`X-Estoq-Sincronizacao: 3` identifica o protocolo disponível; não é o SHA do commit.
Ver [CACHE_E_SINCRONIZACAO.md](CACHE_E_SINCRONIZACAO.md).

## Notas fiscais — somente ADMIN

| Método | Rota | Dados |
| --- | --- | --- |
| POST | `/api/notas-fiscais/analisar` | Multipart `arquivos`; XML/PDF ou até dez JPG/PNG, máximo total 4 MB. |
| GET | `/api/notas-fiscais/{id}` | Revisão/resultado. |
| POST | `/api/notas-fiscais/{id}/confirmar` | `{version, itens, custosConferidos}`. |

Item de confirmação: `id`, `selecionado`, `produtoId`, `nomeProduto`,
`categoriaId`, `unidadeEstoque`, `quantidadeNota`, `fator`, `valorEntrada`,
`validade`, `embalagemConfirmada`, `leituraConferida`, conforme a decisão.
O item retornado na análise/consulta inclui `origemCategoria`, `motivoCategoria`
(opcionais em dados antigos) e `revisarCategoria`. Origens: `FORNECEDOR`,
`CODIGO_BARRAS`, `NOME_EXATO`, `CATALOGO`, `DESCRICAO`, `NAO_IDENTIFICADA`, `REVISAO`.
São explicações, não novos campos obrigatórios de confirmação. Reanalisar um
rascunho recalcula as sugestões e incrementa `version`; confirmação antiga recebe
409. Notas confirmadas não são reanalisadas nem duplicadas.

A conferência final vale globalmente; inconsistências continuam sendo validadas.
O serviço bloqueia a nota e confirma tudo em uma transação; repetição não duplica
estoque. A chave fiscal é única por restaurante. Ver o documento de importação.

## Relatórios, CMV e dashboard

Permissão: ADMIN/NUTRICIONISTA. Filtros de período usam `inicio` e `fim` no formato
`YYYY-MM-DD`; a camada de consulta transforma o fim em corte do dia seguinte.
Sem datas, as rotas de período usam os padrões definidos no controller.

| Método | Rota | Notas |
| --- | --- | --- |
| GET | `/api/relatorios/estoque-atual` | EstoqueDTO. |
| GET | `/api/relatorios/proximos-vencimento` | Lotes próximos. |
| GET | `/api/relatorios/vencidos` | Lotes vencidos. |
| GET | `/api/relatorios/produtos-abertos` | Embalagens. |
| GET | `/api/relatorios/desperdicio` | Perdas, incluindo ajustes negativos já aplicados. |
| GET | `/api/relatorios/desperdicio/agregado` | Agrupamento por motivo. |
| GET | `/api/relatorios/consumo-medio` | `dias` (padrão 30) e `fim`. |
| GET | `/api/relatorios/consumo/dia-semana` | Distribuição por dia. |
| GET | `/api/relatorios/cmv` | Período e `receitaBase` opcional. |
| GET | `/api/relatorios/cmv/mensal` | CMV por mês. |
| GET | `/api/relatorios/cmv/receita-base` | Período obrigatório. |
| PUT | `/api/relatorios/cmv/receita-base` | Salva receita informada por período. |
| GET | `/api/relatorios/faturamento-diario` | Lista dias e total com início/fim inclusivos. |
| PUT | `/api/relatorios/faturamento-diario` | Salva ou corrige data/valor usando version. |
| GET | `/api/relatorios/reposicao-sugerida` | `dias` opcional. |
| GET | `/api/relatorios/pdf/{tipo}` | PDF com os filtros correspondentes. |
| GET | `/api/dashboard/resumo` | Indicadores e CMV. |
| GET/PUT | `/api/parametros-cmv` | Meta: ID/versão/`percentualIdeal`. |

Tipos PDF: `estoque-atual`, `proximos-vencimento`, `vencidos`, `produtos-abertos`,
`desperdicio`, `consumo-medio`, `consumo-dia-semana`, `faturamento`, `cmv`,
`cmv-mensal`, `reposicao-sugerida`. Todos estão disponíveis no bloco Exportar em PDF.
Os fechamentos somam valores monetários exibidos e quantidades por unidade, sem
somar médias ou percentuais. Faturamento identifica dias pendentes e total parcial.
Detalhes em [Relatórios em PDF](RELATORIOS_PDF.md).

CMV = estoque inicial + compras − estoque final. Sem receita válida não calcula
percentual. Relatórios, Visão geral e exportações mostram “Ajustes positivos em
balanços”: soma dos valores das sobras efetivamente aplicadas no período,
retornada em `valorAjustesPositivosBalancos`. Déficits e descartes não entram
nesse total. O campo anterior de perdas não explicadas permanece na API para
compatibilidade: CMV − (consumo registrado + desperdício).
A receita base por período não significa integração com vendas/PDV.

O CMV resolve automaticamente o faturamento diário completo ou o total antigo do
intervalo exato, sem somar as duas bases. Dias pendentes não são dias com R$ 0.
Regras, campos e compatibilidade em [Faturamento diário](FATURAMENTO_DIARIO.md).

## Backup e documentação interativa

| Método | Rota | Permissão / resposta |
| --- | --- | --- |
| GET | `/api/backups` | PLATAFORMA; lista `BackupDTO {nome, tamanhoBytes, criadoEm}`. |
| POST | `/api/backups` | PLATAFORMA; **200 com arquivo binário e Content-Disposition**, não JSON/201. |
| GET | `/api/backups/{nome}` | PLATAFORMA; download do dump validado. |

Backup completo abrange os restaurantes do banco/schema configurado. Não é backup
individual e não está disponível aos perfis dos restaurantes. A geração tem
limite de cinco minutos e impede duas execuções simultâneas na instância.

`/v3/api-docs` e `/swagger-ui/**` dependem da habilitação por configuração;
dev habilita, produção mantém desabilitado por padrão.

## Ajustes de 18/10/2026

Consulte o [anexo de correções](REVISAO_SEGURANCA_2026_10_18.md#api-ajustada): filtros locais `dataInicio`/`dataFim`, custos semanais `valorTotal`/`valorMedio`, unidade no desperdício e endpoints públicos de saúde.

## Confirmação de e-mail e lote do fabricante (24/10)

- `POST /api/auth/email/confirmar`: `{ "token": "token recebido" }`; público,
  exige CSRF; 204 ao confirmar, 400 para link inválido, vencido ou utilizado.
- `POST /api/auth/email/reenviar`: `{ "email": "pessoa@dominio.com" }`; público,
  exige CSRF; 202 com mensagem genérica, 429 por excesso de pedidos do IP.
  Envios limitados a 1/minuto e 5/hora por conta. O link anterior é invalidado.
- Cadastro retorna 201 com `confirmacaoEmailPendente`. Login correto com
  pendência retorna 403 e `motive=EMAIL_NAO_CONFIRMADO` no ErrorResponse do core.
  Senha incorreta continua 401. A API de usuários retorna a pendência e a data
  `emailConfirmadoEm`; legado dispensado tem data nula e pendência false.
- Entrada manual e cada item da confirmação da NF-e aceitam `loteFabricante`
  opcional, até 50 caracteres. O campo acompanha lotes e movimentações.
- Reposição acrescenta origem e janela da média; veja REPOSICAO_SUGERIDA.md.

A ativação real do e-mail depende de OAuth e teste do remetente; default false.
Aplicar V11 (confirmação) e V12 (lote opcional) juntas antes de subir o código.

## Complemento de 27/11/2026 — operação e preferências

OPERACIONAL recebe as mesmas permissões da COZINHA, acrescidas de POST /api/entradas.
COZINHA mantém os acessos anteriores e não pode registrar entradas. Nenhum usuário
existente troca de perfil automaticamente. As consultas auxiliares de produtos e
lotes seguem o restaurante autenticado.

| Método | Rota | Contrato |
| --- | --- | --- |
| GET | `/api/estoque/pagina` | ADMIN/COZINHA/OPERACIONAL. `q`, `somenteAbertos`, `somenteBaixo`, `situacao=TODOS/VENCIDO/PROXIMO`, `page`, `size`. Retorna página e `valorTotal` de todo o resultado filtrado. |
| GET | `/api/estoque/planilha` | ADMIN/NUTRICIONISTA. Mesmos filtros, `idioma=pt-BR/es/en`, sem limite da página. XLSX com células numéricas e data de emissão. |
| GET | `/api/lotes/pagina` | ADMIN/COZINHA/OPERACIONAL. `q`, `vencidos`, `produtoId`, `somenteComSaldo` (padrão true), `page`, `size`. False permite reimprimir lotes salvos já consumidos. |
| GET | `/api/balancos/pagina` | ADMIN/COZINHA/OPERACIONAL. `page`, `size`; ordem data decrescente e ID decrescente. Mantém o DTO completo do balanço para conferência e impressão. |
| GET/PUT | `/api/auth/preferencias` | Todos os perfis autenticados. PUT recebe `{tema, fonte, idioma}`; apenas a própria conta. Tema claro inicial, fonte 90–125%, idioma pt-BR inicial. |
| GET | `/api/documentos` | Público. Versões de termos/privacidade, idioma original e indicador de minuta em revisão. |

POST /api/registro e POST /api/auth/google/cadastro também recebem
`aceitouTermos: true`, `cientePrivacidade: true`, `versaoTermos` e
`versaoPrivacidade`, conforme GET /api/documentos. Ausência ou versão divergente
retorna 400 antes de criar o restaurante. Os dois registros de confirmação usam
responsável e restaurante efetivos e horário UTC do servidor, na mesma transação.
Não há retroatividade nem novo aceite em login, preferências ou consulta aos documentos.

Os relatórios existentes recebem `Accept-Language: pt-BR/es/en` para apresentação;
valores e moeda BRL não mudam. Nomes e conteúdos cadastrados não são traduzidos.
A validade continua usando `diasAlertaVencimento` dos parâmetros existentes do
produto, administrados pela loja, e o dia operacional de America/Sao_Paulo.

A impressão é gerada no navegador a partir de GET /api/lotes/{id}; não existe
endpoint de criação de entrada para reimprimir uma etiqueta.


## Complemento de 02/12/2026 — tabelas e etiquetas da entrada

Os contratos abaixo complementam as rotas anteriores. O isolamento por restaurante e as permissões de cada módulo continuam aplicados no backend.

| Rota | Consulta e resposta |
| --- | --- |
| `GET /api/estoque/pagina` | Acrescenta `categoriaId`, `unidade`, `saldo=TODOS/POSITIVO/ZERO/NEGATIVO`, `ordenar=produto/categoria/unidade/saldo/valor/minimo/situacao/id/codigo`, `direcao=asc/desc`. `situacao` aceita também `OK`, `BAIXO`, `ABERTO`, além de `TODOS/VENCIDO/PROXIMO`. Padrão: produto crescente. Mantém busca, filtros anteriores, página e valor total de todos os resultados filtrados. |
| `GET /api/produtos?ordenar=...` | Consulta paginada do Catálogo: `q`, `categoriaId`, `unidade`, `ativo=ATIVOS/INATIVOS/TODOS` (padrão ATIVOS), `saldo=TODOS/POSITIVO/ZERO/NEGATIVO`, `direcao=asc/desc`, `page`, `size`. A interface usa `id`, `produto`, `categoria`, `unidade`, `codigo`, `saldo` e `situacao` para ordenar. Retorna `Page<ProdutoDTO>`. Requisições sem `ordenar` conservam o CRUD paginado anterior. |
| `GET /api/notas-fiscais/{id}/etiquetas` | Somente ADMIN. Retorna uma lista de `{itemId, quantidadeRecebida, unidadeRecebida, lote: LoteDTO}` para os itens selecionados de uma nota confirmada. Rascunho: 409; nota de outro restaurante: 404. |

A ordenação e os filtros das tabelas são executados no banco antes da paginação, com desempate por ID. Colunas, direções e valores de filtro inválidos são rejeitados com 400. `unidade` usa o enum `UnidadeMedida`. Categorias do menu são carregadas de todas as páginas do cadastro.

A consulta de etiquetas usa o vínculo da movimentação com o lote da confirmação. Não procura apenas o lote mais recente do produto e não altera estoque. A confirmação também persiste a quantidade da nota revisada pelo usuário. A montagem e impressão dos documentos ocorre no navegador.

O endpoint de planilha mantém o contrato documentado em 27/11; os novos filtros de coluna pertencem às consultas paginadas.
