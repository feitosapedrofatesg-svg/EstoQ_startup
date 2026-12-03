# Histórico de mudanças do EstoQ

## 03/12/2026 — acesso operacional a notas fiscais e paginação em Consumo

O perfil OPERACIONAL (identificador interno `COZINHA`) pode analisar e confirmar
notas fiscais para registrar entradas, com autorização na interface e na API.
Em Consumo, as listas de produtos e do histórico oferecem 30 ou 50 itens por
página. Um teste Playwright isolado cobre as duas listas; o teste de histórico
diário delimita o seu controle porque a tela agora contém duas paginações. A
lista de produtos conserva a ordenação alfabética que já existia.

O vídeo da tela de login preenche a coluna esquerda no desktop sem distorção;
é recortado proporcionalmente para cobrir a área disponível.

## 03/12/2026 — filtros por coluna em Movimentações

O histórico permite filtrar tipo, produto, lote, motivo e usuário diretamente nos títulos das colunas e ordenar data, tipo, produto, lote, quantidade, valor, motivo e usuário. As escolhas combinam com o período e os filtros existentes; a paginação acompanha o resultado. A aplicação ocorre sobre o histórico carregado para o período.

## 03/12/2026 — cores controladas pelo tema do EstoQ

Preferência escura do celular não muda mais a aparência da aplicação por conta própria. `color-scheme: only light` no CSS e no meta inicial bloqueia o escurecimento automático nos temas claros; o modo escuro só é ativado quando selecionado no EstoQ. O esquema dos controles do navegador e a barra móvel acompanham o tema escolhido em Configurações. O botão Limpar filtros e ordenação fica alinhado à direita junto aos filtros nas tabelas.

## 02/12/2026 — desktop, colunas e etiquetas da nota fiscal

- Conteúdo ocupa a largura disponível no desktop; aba lateral permite recolher e expandir o menu e mantém a preferência local.
- Unidade e quantidade alinhadas na entrada; filtros de Movimentações com alturas e posições consistentes.
- Estoque e Catálogo permitem ordenar e filtrar pelos títulos das colunas, incluindo categorias cadastradas, unidade, saldo e situação. A ordenação precede a paginação no backend.
- Confirmação da nota oferece uma lista de etiquetas dos itens recebidos, com quantidades ajustáveis e impressão conjunta em A4 ou formato individual.
- Consulta de etiquetas respeita o restaurante e o lote exato da entrada; imprimir novamente não movimenta estoque.
- Conta ADMIN adicional exclusiva do desenvolvimento e script manual para realinhar sequências após cargas locais.
- React Router atualizado para 7.18.7 para atender à auditoria de segurança da publicação.
- Contratos, limites, validação e publicação descritos em [Melhorias de 02/12/2026](MELHORIAS_2026_12_02.md).

## 27/11/2026 — exportação centralizada em Relatórios

Removido o botão Planilha da tela Estoque, conforme solicitação. A exportação
completa continua disponível em Relatórios, com o serviço e o endpoint preservados.

## 27/11/2026 — operação, impressão e configurações

Adicionado o perfil OPERACIONAL (Cozinha + entrada), sem migração de usuários.
Estoque, lista de balanços e lotes de desperdício recebem paginação no servidor.
A situação próxima do vencimento reutiliza o prazo existente de cada produto.
A exportação do estoque passa a uma Planilha XLSX com dados tipados e filtros completos.
Consumo permite consultar o dia, conferir o custo histórico e imprimir a lista completa.
Entradas permitem prévia, impressão e reimpressão de etiquetas pelo navegador.

Configurações ao lado do sino concentram sete temas, fonte, três idiomas, documentos
e suporte. Preferências são da conta, com Claro/100%/pt-BR iniciais. O cadastro exige
duas confirmações e registra responsável, versões e horário do servidor atomicamente.
Termos solicitados pelo responsável foram redigidos como minuta em português, para revisão
antes de produção. V19, V20 e V21 são aditivas, sem apagar dados ou inventar aceites.

Entrega autorizada até homologacao, seguindo dev → homologacao. A main fica preservada.
Detalhes e limitações em [MELHORIAS_2026_11_27.md](MELHORIAS_2026_11_27.md).

## 02/11/2026 — limpeza por unidade

Materiais de limpeza e higiene usam UN no catálogo, na API e nas notas fiscais.
Peso, volume do frasco e capacidade do saco não multiplicam o saldo. Pacotes
com contagem explícita preservam as peças: duas embalagens C/6 de esponja 45 g
entram como 12 UN; consumir uma deixa 11 UN. FR1 também identifica frasco avulso.

A V17 converte cadastros antigos em G/KG/L/ML usando fatores das notas e contagem
por pacote, ajustando histórico, custo unitário, parâmetros e metadados de
embalagem juntos. Bloqueia as tabelas durante a conversão para evitar operações
na unidade antiga. Sem evidência, com conflito ou perda de precisão, preserva
os registros e avisa no log. Entrega limitada a dev e homologacao.

## 02/11/2026 — compra por embalagem

Notas com UN/UN1/PC/PC1 reconhecem peso ou volume explícito da embalagem. Notas
já em KG/G/L/ML não multiplicam novamente pelo tamanho descrito. Caixas,
múltiplas medidas e conflitos de fator pedem conteúdo antes da confirmação.
Bebidas continuam em UN. Fatores compatíveis já conferidos são preservados.

Entrada manual oferece quantidade direta ou por embalagem, com conteúdo,
unidade e prévia. O backend converte com precisão decimal e calcula o custo por
quantidade final. A V16 adiciona metadados opcionais apenas para novas entradas
por embalagem. Não altera saldos, unidades ou fatores antigos.

Auditoria somente em leitura disponível em `scripts/AuditarEmbalagens.java` e
resumo em `scripts/resumir_auditoria_embalagens.py`. Compara evidências, preserva
incertezas e nunca propõe correção automática de saldo. Entrega dev → homologacao.

## 02/11/2026 — classificação de itens pendentes

Auditoria somente em leitura dos cadastros atuais identificou lacunas no
vocabulário fiscal e produtos que permaneceram sem classificação após melhorias
anteriores. Ampliadas regras para cortes de frango, hortifruti, condimentos,
mercearia, molhos, massas e materiais de limpeza, com abreviações e compostos
específicos. Pó para refresco permanece ingrediente; leite de coco não vira
laticínio e caldo de carne não vira carne.

A V15 reclassifica apenas produtos ativos em Sem classificação com sugestão
única dentro do próprio restaurante. Preserva categorias manuais, ambiguidades,
inativos, unidades, saldos, custos e histórico fiscal. Testes cobrem descrições
representativas sem dados privados, categorias indisponíveis e isolamento de lojas.
Entrega limitada a dev e homologacao.

## 02/11/2026 — bebidas por unidade

Cadastro e importação de bebidas usam UN. O volume continua no nome/descrição;
30 garrafas de 500 ml entram como 30 UN e cada consumo baixa uma unidade.
Caixas usam a quantidade de garrafas/latas por item da nota, preservada no vínculo
do fornecedor. A API rejeita novos cadastros de bebidas em medidas de volume.

A V14 converte bebidas antigas de L/ML quando existe fator avulso consistente
nas notas confirmadas ou volume explícito no nome. Ajusta lotes, movimentações,
balanços, embalagens abertas, parâmetros, notas e vínculos, multiplicando o preço
unitário pelo mesmo fator para preservar os custos. Fatores conflitantes,
embalagens desconhecidas e conversões inexatas são preservados para conferência,
com aviso no log. Não altera valores pagos, quantidades fiscais ou outras categorias.

Entrega limitada a dev e homologacao.

## 24/10/2026 — confirmação de e-mail e reposição automática

Média da reposição calculada em lote pelas movimentações do período do produto,
com alternativa manual preservada. Tela e três formatos de exportação mostram
origem e período. Prazo cadastrado ou sete dias, sem lotes vencidos.

Confirmação por link para novas contas e troca de e-mail quando ativada. Legado
preservado, tokens de uso único salvos como hash, prazo de 24 h, reenvio limitado
e envio pós-commit pela Gmail API. Erros reutilizam o contrato do core. Código
inclui autorização local do remetente em `apis/`, sem outro deploy ou SDK.
A função nasce desligada até OAuth e entrega real serem validados pelo dono.
Migração V11; ferramentas de limpeza consideram tokens vinculados ao usuário.

## 24/10/2026 — lote do fabricante

Campo opcional na entrada manual e em cada item da NF-e. Código interno,
custos e saldos continuam separados mesmo quando o número se repete.
Informação exibida nas consultas de lotes, movimentações e exportações.
Migração V12 adiciona duas colunas opcionais; deve acompanhar a V11.

## 24/10/2026 — camadas e exportações compartilhadas

Controller delega PDF/CSV/XLS aos serviços; os três formatos usam a mesma
preparação de dados, filtros e totais. CSV considera a receita informada e
escapa separadores, aspas e fórmulas de texto. XLS mantém HTML compatível com
Excel, com todos os tipos de relatório. Adapter de produto só converte; saldo
é consultado pelo serviço, em lote nas listagens. Validação de versões e
arredondamento monetário reutilizam o core. Componentes de balanço e UI foram
separados preservando imports, e mensagens de erro usam um helper comum.

## 23/10/2026 — filtro por usuário em Movimentações

O Histórico de Movimentações ganha um seletor pesquisável de **Usuário**, com
nome, e-mail, perfil e indicação de inativo. A lista percorre todas as páginas
da equipe do restaurante. **Todos os usuários** remove somente esse filtro;
tipo, produto e período continuam combinados. A seleção fica na URL como
`usuario`, enviada à API no parâmetro existente `usuarioId`.

A tabela mostra o nome do responsável e os totais acompanham os registros
filtrados. Usuários desativados continuam disponíveis para consulta histórica.
Falhas ao carregar a equipe não limpam o filtro; há uma ação para tentar
novamente. A API acrescenta `usuarioNome` às respostas, usando o relacionamento
já carregado pela consulta. Sem migração e sem mudanças de permissão: a tela
permanece exclusiva do ADMIN e os dados seguem isolados por restaurante.

## 23/10/2026 — efeito tátil somente no Dashboard

Cards clicáveis e botões da Visão geral recebem pressão rápida e retorno por
mola, adaptados da referência **Tactile Button — Originkit**, usando `motion/react`.
A base laranja usa o tema existente; fontes, textos, tamanhos e destinos foram
preservados. A profundidade foi ajustada para 6 px para caber nos espaçamentos
atuais. O card Embalagens abertas continua levando a Desperdício.

O contexto de animação existe somente no Dashboard: menu, alertas do cabeçalho,
demais telas, controles desabilitados e indicadores sem permissão de navegação
não recebem o efeito. Teclado, cancelamento de toque, saída do ponteiro e perda
de foco liberam a pressão. A preferência de movimento reduzido desativa o
deslocamento e as transições, inclusive ao mudar com a página aberta; desativá-la
reativa o efeito. Foco e comportamento nativo de links/formulários
permanecem preservados.

## 23/10/2026 — destino do card Embalagens abertas

O card **Embalagens abertas** do Dashboard passa a abrir **Desperdício**, onde
fica o bloco de embalagens abertas. Apenas o destino mudou; visual e permissões
foram mantidos.

## 22/10/2026 — cards do Dashboard com navegação

Os seis indicadores da Visão geral passam a ser links para o ADMIN, inclusive
quando o contador está zerado: Produtos ativos → Catálogo; Estoque baixo e
Próximos a vencer → Estoque; Vencidos → Desperdício; Embalagens abertas → Consumo;
Balanços pendentes → Balanço. A navegação abre a tela correspondente, sem aplicar
novos filtros automaticamente. As cores, dimensões e valores foram preservados.

`StatCard` aceita `to` opcional e usa um link nativo com foco de teclado; sem
destino, permanece informativo. O Nutricionista não recebe links para áreas
restritas e o Operacional continua entrando diretamente no Estoque. Sem alteração
de API, banco ou permissões. Cobertura em `frontend/tests/dashboard-cards.spec.ts`.

## 22/10/2026 — sugestões de categorias de NF-e mais específicas

O classificador local reconhece mais abreviações fiscais e prioriza o nome
completo normalizado, desconsiderando a embalagem, antes da primeira palavra.
Tipos diferentes não herdam categorias pelo mesmo termo genérico; filé de
tilápia não recebe a categoria de filé de frango. Prefixos específicos distinguem
bebida láctea e batata palha. Produtos inativos e Sem classificação não propagam
novas sugestões. Casos conflitantes continuam para revisão; escolhas manuais,
categorias de produtos existentes, custos e conversões permanecem preservados.
Sem dependências novas, serviços externos ou migração. Detalhes em
[IMPORTACAO_NOTAS_FISCAIS.md](IMPORTACAO_NOTAS_FISCAIS.md).

## 22/10/2026 — perfil Operacional na interface

O perfil antes exibido como **Cozinha** passa a se chamar **Operacional** no
menu, na lista e nos formulários de usuários, além dos textos explicativos.
O identificador `COZINHA` permanece no banco, na API e nas verificações de
permissão: contas existentes continuam funcionando sem migração. Estoque,
Consumo, Desperdício, Balanço e consulta ao Catálogo mantêm os mesmos acessos;
Movimentações continua restrita ao ADMIN. Referências a cozinha como restaurante
ou ambiente de trabalho não foram renomeadas.

## 21/10/2026 — finalização de balanço sem itens

A correção anterior tratava saldos zerados, mas não o retrato com **0 itens**.
O ADMIN agora pode usar **Finalizar sem itens**, com confirmação explícita, para
encerrar esses balanços, inclusive os que já estavam em contagem. A API aceita
`itens: []` quando o balanço realmente não tem itens, mantendo as validações de
estado, versão e permissão. Não cria contagens nem movimentações de estoque.

## 21/10/2026 — balanço zerado pode ser finalizado

Balanços com todos os saldos zerados exibiam `0` nos campos, mas os itens
continuavam sem contagem e o botão de confirmação não aparecia. A tela agora
explica que o valor exibido é uma sugestão e oferece **Aceitar saldo do sistema**,
que preenche somente os itens ainda não contados, preserva contagens salvas e
exige confirmação explícita. O ADMIN continua responsável por confirmar o balanço.
Sem migração; API e regras de concorrência documentadas em
[API_ENDPOINTS.md](API_ENDPOINTS.md), [CACHE_E_SINCRONIZACAO.md](CACHE_E_SINCRONIZACAO.md)
e [THREADS_E_SINGLETON.md](THREADS_E_SINGLETON.md).

## 21/10/2026 — atalho de nota fiscal e permissões da cozinha

O Catálogo passa a exibir **Importar nota fiscal** ao lado de **Novo produto**,
restrito ao ADMIN, com o mesmo link para `/notas-fiscais` já usado em
Movimentações. O perfil COZINHA perde o item **Movimentações** do menu e o acesso
direto à tela; Estoque, Consumo, Desperdício, Balanço e Catálogo permanecem.
Nenhuma API ou migração foi alterada. Validação em 1440, 390 e 320 px, com 89
testes Playwright e CI aprovada em dev e homologação. Detalhes em
[Mudanças de frontend](FRONTEND_CATALOGO_E_PERFIS.md) e
[Homologação detalhada](HOMOLOGACAO_DETALHADA_2026_10_21.md).

## 21/10/2026 — desperdício em vermelho e sino da referência

As barras do bloco Desperdício em Relatórios usam o vermelho de erro `#BE1328`
sobre trilho `#FFF0F2`, sem alterar medidas. O botão da central de alertas
mantém 44 × 44 px e passa a exibir superfície branca, ícone `#52545B` e ponto
laranja forte `#EF7320`; a ação “Marcar como visto” usa `#C85200` e a contagem
continua acessível pelo rótulo e pelo painel. Sem mudanças de layout, navegação
ou comportamento. Detalhes em [Tema Nutrigo](TEMA_NUTRIGO.md).

## 21/10/2026 — cores e tipografia Nutrigo

Tema baseado no CSS dos componentes Figma exportado pelo usuário: superfícies
claras, acento verde `#C2E66E` e Poppins 400/500/600 hospedada localmente.
Tons de texto e estados receberam ajustes explícitos de contraste. Medidas,
layout, imagens, sombras, animações e funcionalidades foram preservados.
Quebras naturais da nova fonte foram registradas sem compensar o layout.
Valores de origem, ajustes e verificações em [Tema Nutrigo](TEMA_NUTRIGO.md).
Validação restrita à homologação; a produção depende de aprovação.

## 20/10/2026 — preparação da homologação online

Blueprint separado para o backend de homologação, perfil prod/homologacao e
identificação pública do ambiente junto à versão. Configuração Vercel separa
a API de testes da produção e bloqueia previews sem destino de teste definido.
Banner identifica o site de homologação. Medidor HTTP valida ambiente/commit,
autentica uma conta de teste e registra latência e erros de consultas reais.
Provisionamento e validação online dependem do acesso às contas dos provedores;
os arquivos não criam o ambiente automaticamente.

## 20/10/2026 — branch de homologação

Branch `homologacao` criada a partir da versão estável compartilhada por dev e main.
O fluxo passa a ser dev → homologacao → main, com CI em pushes e pull requests
nas três branches. A promoção usa o commit aprovado, para não levar alterações
posteriores da dev sem revisão. A branch não cria infraestrutura de testes;
backend e banco separados ainda precisam ser provisionados para um site de homologação.

## 19/10/2026 — categorias de itens da nota fiscal

Abreviações de bebidas e prioridade do tipo sobre sabor corrigem H2O de limão.
Histórico de fornecedor exige descrição/unidade compatíveis para reutilizar produto
e fator. Sugestões mostram origem, motivo e aviso em casos ambíguos; a revisão
continua com uma única conferência final. Reanálise de rascunho recalcula sugestões
e invalida versões antigas. V10 adiciona explicações sem alterar notas confirmadas.
Produtos existentes mantêm a categoria cadastrada e indicam divergências para
correção no Catálogo. Sem novas dependências ou serviços externos.

## 19/10/2026 — estoque mínimo padrão de 3

Produtos novos recebem mínimo 3 na unidade de cadastro, inclusive na importação
de notas, que usa ProdutoService. Médio e máximo começam em 3 para respeitar a
ordem dos níveis. O formulário permite personalizar ou informar zero.
A migração V9 atualiza uma única vez os mínimos existentes zerados, preserva
mínimos personalizados e eleva médio/máximo apenas quando necessário.
Versões dos parâmetros alterados são incrementadas para proteger edições abertas.

## 19/10/2026 — botão compacto de recalcular CMV

Botão Recalcular com 132 × 44 px, mantendo cores, tipografia, ícone, sombra e
estrutura dos filtros. No celular permanece abaixo das datas e à direita.
Tamanho estável durante o carregamento e área de toque de 44 px.
Sem alteração nos cálculos ou na API.

## 19/10/2026 — faturamento e totais nos PDFs

Exportações de faturamento diário e consumo por dia da semana; CMV mensal e
embalagens abertas disponibilizados na interface. Todos os relatórios possuem
fechamento com valores monetários, contagens ou quantidades por unidade.
Faturamento parcial preserva pendências e separa a referência histórica, sem
dupla contagem. Layout permite vários totais com paginação.
Regras em [Relatórios em PDF](RELATORIOS_PDF.md).

## 19/10/2026 — base diária de faturamento para CMV

Faturamento salvo por restaurante/data com correção por versão, distinção entre
zero e pendência e soma automática para os relatórios, dashboard e PDF. Totais
antigos por período ficam preservados, sem rateio nem dupla contagem. APIs e
publicação descritas em [Faturamento diário](FATURAMENTO_DIARIO.md).

## 18/10/2026 — confirmação na criação e alteração de senha

Cadastro público, criação/edição de usuários e redefinição pela PLATAFORMA exigem
senhas iguais antes de enviar. Na edição, os dois campos vazios mantêm a senha.
A confirmação é apenas local ao formulário, não é gravada nem enviada na API.
Testes de interface cobrem divergência, confirmação ausente, preservação da senha
existente e envio correto. O login permanece com um campo de senha.

## 18/10/2026 — preparação de banco vazio no Supabase

Referência de ambiente para Session pooler, schema privado `estoq_v2`, scripts de
provisionamento e criação inicial de PLATAFORMA sem senha fixa. Gerador local de
BCrypt com entrada oculta; PostgreSQL descartável valida scripts e migração até V8.
O Neon não é apagado. A troca efetiva depende da configuração do projeto e do
Render, conforme [procedimento Supabase](DEPLOY_SUPABASE.md).

## 18/10/2026 — ociosidade do Neon e mensagem de login

Healthcheck automático consulta apenas o processo, pool de produção libera conexões
ociosas sem pings e falhas internas de autenticação retornam 503 com o contrato de
erro do core. Login distingue indisponibilidade de credenciais recusadas.
Procedimento e limitações em [Neon e consumo](NEON_E_CONSUMO.md).

## 18/10/2026 — revisão de segurança e estoque

Correções de fuso, impressão do balanço, saldo disponível na reposição, reconciliação de alertas, proteção do último ADMIN, validações, auditoria administrativa e consultas de notas/relatórios. Dependências atualizadas e scanner no CI. API, migração V8 e operação descritas no [anexo da revisão](REVISAO_SEGURANCA_2026_10_18.md).

Revisão: **12/10/2026**. Registro das entregas recentes, conferido no Git.
O commit `6bdddad` registra a correção de horários; a revisão atual acrescenta
a reorganização e as correções de responsividade descritas abaixo.
As decisões atuais prevalecem sobre descrições históricas de etapas anteriores.

## 12/10/2026 — exportação de desperdício e totais dos PDFs

- Corrigida a exportação de desperdício quando a descrição opcional do motivo está vazia ou nula.
- Campos textuais opcionais não interrompem a montagem das linhas do PDF.
- Estoque atual, vencidos e desperdício apresentam total monetário no fechamento.
- O fechamento permanece junto aos últimos itens; totais usam os valores exibidos em centavos.
- Testes cobrem descrição ausente, perdas de balanço, totais e fechamento em várias páginas.

## 12/10/2026 — layout dos relatórios impressos

- Tabelas reais no PDFBox, com larguras medidas e quebra de texto sem truncamento.
- A4 retrato/paisagem, cabeçalhos repetidos, emissão, página X de Y e números alinhados.
- Nove tipos de PDF com formatação brasileira, unidades e resumo de CMV já calculado.
- Impressão de consumo com cabeçalho, metadados, legenda de conferência e fechamento.
- Estilos exclusivos da saída impressa; cálculos, filtros e telas normais preservados.
- Testes de limites de página, conteúdo extenso, filtros e geração de todos os tipos.

## 12/10/2026 — período único nos relatórios

- Campos De e Até compartilhados, iniciados no dia local atual, e receita base do período.
- CMV, desperdício, consumo médio e gráfico semanal usam o mesmo intervalo inclusivo.
- Histórico mensal usa os limites escolhidos; meses nas bordas podem ser parciais.
- PDFs de CMV, desperdício e consumo recebem os mesmos filtros da tela; CMV inclui a receita base salva.
- Estoque, vencimentos e reposição continuam operacionais e atuais, identificados na tela; não representam um estoque histórico.
- Mantidos estilos, rolagem após oito itens e recolhimento apenas da reposição.

## 12/10/2026 — consumo rápido e impressão

- Lista de seleção por categoria, controles −/+, atalhos e painel numérico próprio.
- Digitação da busca liberada somente após dois toques; quantidades preservadas nos filtros.
- Conferência com impressão antes de gravar e lista diária consolidada por produto/unidade.
- Novo registro conjunto transacional, com chave persistida pela migração V7 contra duplicação.
- Resposta atualiza saldos/histórico sem esperar recarga; consultas e avaliação de alertas agrupadas.
- Endpoint individual preservado e unidade acrescentada ao DTO de movimentação.

## 12/10/2026 — responsividade de celular e tablet

- Criado `frontend/src/responsividade/`, dividido em `desktop`, `celular` e `tablet`.
- Centralizados layout e regras de adaptação, mantendo fontes, cores e estilo.
- Tabelas gerais em cartões com rótulos até 1024 px; textos e valores longos quebram dentro da tela.
- Ajustados largura útil, filtros, ações, modais, áreas seguras e atalhos da nota fiscal.
- Separados mídia e mensagem do login no tablet; ampliados controles de toque.
- Preservada a rolagem dos relatórios após oito itens, medindo as linhas adaptadas.
- Aplicada a skill `mobile-converter`; validação frontend com 40 testes e matriz de 320 a 1440 px.

## 10/10/2026 — entrada, agendamento e interface

| Commit | Entrega |
| --- | --- |
| `ad28434` | Recolhimento limitado às listas solicitadas, com controles aparentes. |
| `5658720` | Próximo balanço no dashboard/tela de balanço e aviso na data agendada. |
| `40ccfe2` | Leitura NF-e PDF/XML, revisão, vínculos e confirmação de entrada. |
| `1889aff` | JPG/PNG com OCR, câmera, limites de leitura e conferência humana. |
| `864c653` | Atalhos para ir ao início/fim da lista da nota. |
| `abfb3d7`, `d7c75a5` | Conferência final libera confirmação global; pendências inválidas são explicadas. |
| `fa0ca6c` | Associação automática de categorias para itens importados. |

A confirmação acrescenta quantidade via lote/entrada para produto existente ou
cria produto novo. A leitura não altera estoque, e repetir confirmação não duplica.
Custos, descontos e fatores continuam sendo validados mesmo com conferência global.

## 11/10/2026 — restaurantes novos e permissões

| Commit | Entrega |
| --- | --- |
| `55e14d8` | 13 categorias padrão no cadastro e migração V6 para lojas elegíveis. |
| `4dbfdff` | Bloco Itens para excluir do estoque reservado ao ADMIN. |
| `e20641e` | Histórico de desperdício e embalagens abertas sempre expandidos. |
| `3095a6d` | Desperdício e Consumo médio dos relatórios mostram até oito linhas, com rolagem quando há mais. |

COZINHA mantém consumo e desperdício operacional; não recebeu exclusão ou ajuste
administrativo. Diferença negativa de balanço aplicada integra a perda geral
sem gerar segunda movimentação de descarte.

## 12/10/2026 — base, cache e sincronização

| Commit | Entrega |
| --- | --- |
| `ff7a70e`, `c802395` | Isolamento de restaurante, revisão de backup/CMV/paginação, baseline de banco novo e imports da pesquisa paginada. |
| `30173c3` | Reutilização das listas com cache por sessão: 15 segundos operacional, um minuto demais consultas, revalidação em segundo plano. |
| `2c5337a` | Proteção concorrente de balanço e eventos pós-commit por restaurante. |
| `a9f85a1` | SSE no navegador, atualização entre sessões, preservação de rascunhos e conflitos explícitos. |

O banco é compartilhado com isolamento por restaurante. O produto passou de
proposta de execução local/PWA para aplicação web multitenant. O backup completo
permanece, mas é exclusivo da PLATAFORMA; backup individual não foi implementado.

## 12/10/2026 — correção da regressão de desempenho

| Commit | Entrega |
| --- | --- |
| `fe03a9f` | Remove consultas por produto, cria retrato/alertas em lote e evita leituras duplicadas durante eventos. |
| `33c4733` | Carrega parâmetros junto dos produtos ao consultar alertas de balanço. |

A primeira implementação de proteção/sincronização causou lentidão. A correção
manteve as garantias de concorrência e reduziu consultas repetidas. Uma leitura
de balanços com 186 produtos caiu de aproximadamente 55 s para 1,8 s no cenário
medido em produção. Testes de PostgreSQL verificam limites de consultas, versões,
rollback, permissões e isolamento; não há promessa de latência fixa.

## 12/10/2026 — ordem, alertas e horário

| Commit | Entrega |
| --- | --- |
| `a8a8460` | Históricos mais recentes no topo; embalagens ordenadas pela última movimentação; Visto remove imediatamente e bloqueia cliques repetidos. |
| `6bdddad` | Horários UTC exibidos no fuso do navegador; gravação UTC explícita em Java e SQL em lote. |

A ordem visual não altera a seleção dos lotes para consumo. Estoque e catálogo
mantêm suas próprias ordenações. Na central de alertas, erro ao gravar Visto
recoloca a linha para nova tentativa; uma resposta antiga não desfaz a confirmação.

Exemplo do horário corrigido: 19:26 UTC → 16:26 na Bahia. Teste também cobre a
virada do dia, offset explícito e preservação da validade sem horário. Não foi
feita uma migração para subtrair três horas dos registros existentes.

## Revisão documental de 12/10/2026

Atualizados os documentos de requisitos, camadas, API, resumo, deploy, Git/CI,
notas, planilha, responsividade e concorrência, incluindo Word. Acrescentados
índice, cache/sincronização, backup/restauração e este histórico. O exemplo de CI
passa a espelhar o workflow ativo. O CSV de referência mantém seus dados originais.

Última validação funcional: 99 casos backend, sem falhas (skips de OCR conforme
ambiente), 29 casos Playwright e build. CI da dev/main passou; a publicação da
correção de horário foi confirmada no site com consulta de um balanço real.

## Limites atuais

Ainda não há backup por restaurante, escrita offline, reabertura de balanço,
infraestrutura de SSE/sessão compartilhada entre instâncias, PDV, emissão fiscal
ou integração automática de faturamento. Essas possibilidades são evoluções,
não recursos já entregues.

## 12/10/2026 — preparação para iniciar com dados reais

- Utilitário administrativo em `scripts/limpar_restaurantes_teste.py`, com inspeção,
  ensaio de restauração e execução explícita; nenhum endpoint ou migração automática.
- Manifesto fixa os restaurantes de teste; contas PLATAFORMA, novos restaurantes,
  sequências e histórico Flyway são preservados. Exclusão respeita FKs e transação.
- Execução exige duas cópias do dump e comprovante do ensaio, vinculados por SHA-256.
- Testes PostgreSQL reais cobrem preservação, rollback e bloqueios de segurança.
- Procedimento e configuração inicial registrados em `INICIO_PRODUCAO.md`.
- A implementação da ferramenta não significa que a limpeza remota foi executada;
  produção depende do acesso ao Neon, backup e ensaio efetivamente verificados.

### Execução da preparação no Neon

- Backup completo salvo fora do Render, com segunda cópia local e hashes iguais.
- Restauração do schema da aplicação ensaiada em PostgreSQL 18 isolado; conteúdo
  das 26 tabelas conferido contra a origem antes da exclusão.
- 17 restaurantes de teste e 22 usuários operacionais removidos em transação.
  A conta PLATAFORMA, o histórico Flyway, as sequências e a tabela de exemplo
  própria do Neon foram preservados e conferidos contra o backup.
- Registros antigos das tabelas filhas de movimentação sem restaurante_id foram
  contemplados pelo vínculo com a movimentação principal e testados em PostgreSQL.
- A extensão gerenciada pg_session_jwt permanece no dump completo e na produção;
  o ensaio local do schema da aplicação não homologa sua restauração no Neon.
- Backups e registro detalhado ficam em dados/, ignorado pelo Git. O cadastro
  do restaurante real e a troca das credenciais permanecem a cargo do responsável.
