# 3. Prototipação e apresentação visual

> Requisito de IHC: **Prototipação e Apresentação Visual (baixa, média e alta fidelidade)**
> As mesmas cinco telas centrais foram prototipadas nos três níveis, para mostrar a evolução da ideia até o sistema publicado.

| # | Tela | Perfil | Tarefa (ver HTA) |
|---|---|---|---|
| 1 | Login | Todos | Acesso |
| 2 | Consumo | Cozinha | T1 |
| 3 | Entrada de itens | Administração | T2 |
| 4 | Relatórios e CMV | Administração / Nutricionista | T5 |
| 5 | Balanço físico | Cozinha + Administração | T4 |

## 3.1 Baixa fidelidade (wireframes)

Feitos no início do projeto (etapa de Projeto do Sistema) para discutir **estrutura e conteúdo**, sem cores nem identidade visual. Elementos representados por caixas e rótulos genéricos.

| Tela | Wireframe |
|---|---|
| 1. Login por PIN (proposta inicial) | ![Wireframe login](img/baixa-01-login-pin.png) |
| 2. Consumo do dia | ![Wireframe consumo](img/baixa-02-consumo.png) |
| 3. Entrada de itens | ![Wireframe entrada](img/baixa-03-entrada.png) |
| 4. Relatórios (Dashboard/CMV) | ![Wireframe relatórios](img/baixa-04-relatorios.png) |
| 5. Conferência física | ![Wireframe balanço](img/baixa-05-balanco.png) |

## 3.2 Média fidelidade

Protótipos em **tons de cinza**, com o layout definitivo, os textos reais da interface, os componentes (cartões, chips, tabelas, janelas) e a hierarquia visual, mas **sem cores da marca, fotos ou tipografia final**. Servem para validar o fluxo e a disposição antes de aplicar a identidade visual. Incorporam as decisões tomadas depois dos wireframes: login por e-mail e senha (CR-002), consumo em cartões com atalhos (sem digitação) e balanço com confirmação item a item.

Fonte editável: [`img/fonte/prototipos-media-fidelidade.html`](img/fonte/prototipos-media-fidelidade.html) (abrir no navegador).

| Tela | Protótipo de média fidelidade |
|---|---|
| 1. Login | ![Média login](img/media-01-login.png) |
| 2. Consumo (tablet) | ![Média consumo](img/media-02-consumo.png) |
| 3. Entrada de itens (janela) | ![Média entrada](img/media-03-entrada.png) |
| 4. Relatórios e CMV | ![Média relatórios](img/media-04-relatorios.png) |
| 5. Balanço físico | ![Média balanço](img/media-05-balanco.png) |

## 3.3 Alta fidelidade

Capturas do **sistema em funcionamento** (com dados de teste), com a identidade visual final: paleta Nutrigo, tipografia Poppins, cartões arredondados e o logotipo EstoQ. A própria aplicação publicada funciona como **protótipo interativo**: https://estoq-oficial.vercel.app

| Tela | Alta fidelidade |
|---|---|
| 1. Login | ![Alta login](img/alta-01-login.png) |
| 2. Consumo (tablet) | ![Alta consumo](img/alta-02-consumo.png) |
| 3. Entrada (Movimentações) | ![Alta movimentações](img/alta-03-entrada-movimentacoes.jpg) |
| 4. Relatórios e CMV | ![Alta relatórios](img/alta-04-relatorios-cmv.jpg) |
| 5. Balanço físico | ![Alta balanço](img/alta-05-balanco.jpg) |
| Extra: Visão geral com central de alertas | ![Alta visão geral](img/alta-06-visao-geral-alertas.jpg) |
| Extra: Desperdício | ![Alta desperdício](img/alta-07-desperdicio.jpg) |

## 3.4 Identidade visual (alta fidelidade)

| Elemento | Decisão | Motivo |
|---|---|---|
| Paleta | Tema Nutrigo: verde-limão para ações principais, laranja da marca, vermelho para prejuízo/erro | Contraste AA verificado em teste automatizado; cor nunca é a única pista (sempre há texto) |
| Tipografia | Poppins, com a fonte do sistema como alternativa | Leitura clara em tablet e números grandes nos indicadores |
| Componentes | Cartões com cantos arredondados, chips de categoria, tabelas que viram cartões no celular | Agrupamento visual (Gestalt) e responsividade |
| Navegação | Menu lateral por perfil; recolhível até 1280 px | Mais área útil no tablet |
| Feedback | Avisos (toasts), selos de status ("Disponível", "Sem saldo", "Vencido") | Visibilidade do estado do sistema |

## 3.5 Evolução entre os níveis

| Tela | Baixa → Média | Média → Alta |
|---|---|---|
| Login | PIN numérico de 6 dígitos substituído por **e-mail e senha** (segurança e rastreabilidade, CR-002); botão de entrar com Google (CR-006) | Painel da marca com imagem e logotipo; botão "Mostrar senha" |
| Consumo | Formulário com campos (produto, quantidade, unidade) substituído por **cartões com botões +/− e atalhos**, para não exigir digitação | Cores indicam saldo, seleção e item indisponível; conferência em janela |
| Entrada | Formulário fixo na página virou **janela "Registrar entrada"** na tela Movimentações, com opção por embalagem e lote do fabricante; importação de nota fiscal | Indicadores de compras, consumo e desperdício no topo |
| Relatórios | Grade de indicadores + tabela por produto virou **cartão de CMV diante da meta**, CMV mês a mês e desperdício por motivo | Gráficos, exportação unificada PDF/CSV |
| Balanço | Três blocos mantidos (agendamento, contagem, histórico); confirmação **item a item** com cálculo da diferença | Barra de progresso, aviso de conflito entre aparelhos |
