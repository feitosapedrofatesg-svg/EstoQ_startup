# 2. Modelagem de tarefas e projeto de diálogo

> Requisito de IHC: **Modelagem de Tarefas e Projeto de Diálogo**
> Técnica usada: **Análise Hierárquica de Tarefas (HTA)**, com planos que dizem em que ordem as subtarefas são feitas, e **diagrama de diálogo** (estados = telas/janelas; transições = ações do usuário).
> Os diagramas usam Mermaid e aparecem desenhados no próprio GitHub.

## 2.1 Tarefas principais por perfil

| ID | Tarefa | Perfil | Frequência | Criticidade |
|---|---|---|---|---|
| T1 | Registrar o consumo do preparo | Cozinha | Várias vezes por turno | Alta (afeta saldo e CMV) |
| T2 | Dar entrada de mercadoria | Administração / Operacional | Diária | Alta (gera lote, validade e custo) |
| T3 | Registrar um desperdício | Cozinha / Administração | Diária | Média |
| T4 | Fazer o balanço físico | Cozinha (contagem) + Administração (confirmação) | Semanal | Alta (ajusta o estoque) |
| T5 | Consultar o CMV do período | Administração / Nutricionista | Semanal ou mensal | Alta (decisão de negócio) |

## 2.2 HTA: T1, registrar o consumo do preparo

```mermaid
flowchart TD
  T1["0. Registrar consumo do preparo"]
  T1 --> A["1. Abrir a tela Consumo"]
  T1 --> B["2. Selecionar os itens usados"]
  T1 --> C["3. Conferir"]
  T1 --> D["4. Confirmar"]
  B --> B1["2.1 Filtrar por categoria<br/>(opcional)"]
  B --> B2["2.2 Localizar o cartão do produto"]
  B --> B3["2.3 Ajustar a quantidade<br/>(+ / − ou +0,1 · +0,5 · +1)"]
  B --> B4["2.4 Abrir embalagem<br/>(se for usar parte de um pacote)"]
  C --> C1["3.1 Tocar 'Registrar consumo de N itens'"]
  C --> C2["3.2 Revisar a lista na janela de conferência"]
  D --> D1["4.1 Tocar 'Confirmar consumo'"]
  D --> D2["4.2 Ver o saldo atualizado"]
```

**Plano 0:** 1 → 2 (repetir para cada item) → 3 → 4. Se, em 3.2, algo estiver errado, voltar a 2.
**Plano 2:** 2.1 se houver muitos produtos → 2.2 → 2.3; 2.4 apenas para embalagem fechada que será usada em parte.
**Regra do sistema:** a baixa sai do lote que **vence primeiro** (PVPS) e, em empate, do mais antigo (PEPS). O usuário não precisa escolher o lote.

## 2.3 HTA: T2, dar entrada de mercadoria

```mermaid
flowchart TD
  T2["0. Dar entrada de mercadoria"]
  T2 --> A["1. Escolher a forma de entrada"]
  A --> A1["1.1 Importar nota fiscal<br/>(XML, PDF ou foto)"]
  A --> A2["1.2 Registrar entrada manual"]
  A1 --> N1["1.1.1 Enviar o arquivo"]
  A1 --> N2["1.1.2 Revisar itens, categorias e custos"]
  A1 --> N3["1.1.3 Marcar 'Conferi os itens...' e confirmar"]
  A2 --> M1["1.2.1 Escolher o produto"]
  A2 --> M2["1.2.2 Informar quantidade direta ou por embalagem"]
  A2 --> M3["1.2.3 Informar valor total pago"]
  A2 --> M4["1.2.4 Informar validade e lote do fabricante (opcionais)"]
  A2 --> M5["1.2.5 Registrar entrada"]
  T2 --> E["2. Imprimir etiqueta do lote (opcional)"]
```

**Plano 0:** 1.1 quando houver nota fiscal; senão 1.2 → 2 se quiser etiquetar o produto.
**Plano 1.1:** 1.1.1 → 1.1.2 → 1.1.3 (a nota **só altera o estoque depois da revisão humana**).

## 2.4 HTA: T4, fazer o balanço físico

```mermaid
flowchart TD
  T4["0. Fazer o balanço físico"]
  T4 --> P["1. Planejar"]
  T4 --> C["2. Contar"]
  T4 --> F["3. Fechar"]
  P --> P1["1.1 Agendar a frequência (opcional)"]
  P --> P2["1.2 Criar 'Novo balanço' (geral ou por categoria)"]
  P --> P3["1.3 'Iniciar contagem' (gera a lista de itens)"]
  C --> C1["2.1 Para cada item: digitar a contagem física"]
  C --> C2["2.2 Ver a diferença calculada"]
  C --> C3["2.3 Confirmar o item"]
  C --> C4["2.4 'Aceitar saldo do sistema' para itens não contados (opcional)"]
  F --> F1["3.1 'Confirmar balanço'"]
  F --> F2["3.2 'Gerar ajustes de estoque'"]
  F --> F3["3.3 Imprimir o resultado (opcional)"]
```

**Plano 0:** 1 → 2 (repetir 2.1 a 2.3 para cada item) → 3. A confirmação (3.1/3.2) é do perfil Administração.
**Regra do sistema:** cada diferença vira uma movimentação de **ajuste**: o déficit baixa dos lotes que vencem primeiro e aparece no histórico de perdas como "Diferença negativa de balanço"; o superávit é somado ao estoque. Nada é apagado, tudo fica rastreável.

## 2.5 HTA: T3 e T5 (resumidas)

| T3: Registrar desperdício | T5: Consultar o CMV |
|---|---|
| 1. Abrir Desperdício | 1. Abrir Relatórios e CMV |
| 2. Escolher o produto (ou o lote vencido na lista) | 2. Definir o período (De / Até) |
| 3. Informar a quantidade descartada | 3. Tocar "Recalcular" |
| 4. Escolher o motivo (Vencimento, Deterioração, Preparo incorreto, Sobra não aproveitada, Outro) | 4. Ler o CMV e o percentual diante da meta |
| 5. Descrever o motivo se for "Outro" | 5. Ver desperdício por motivo e CMV mês a mês |
| 6. Registrar desperdício | 6. Exportar em PDF ou CSV (opcional) |

## 2.6 Projeto de diálogo

### 2.6.1 Diagrama de diálogo geral (navegação entre telas)

```mermaid
stateDiagram-v2
  [*] --> Inicio: acessa estoq-oficial.vercel.app
  Inicio --> Login: "Entrar"
  Inicio --> Cadastro: "Cadastrar minha cozinha"
  Cadastro --> Login: conta criada
  Login --> Login: credencial inválida (mensagem de erro)
  Login --> VisaoGeral: perfil ADMIN ou NUTRICIONISTA
  Login --> Estoque: perfil COZINHA ou OPERACIONAL

  state "Área autenticada (menu lateral por perfil)" as Area {
    VisaoGeral --> Relatorios: card CMV / menu
    VisaoGeral --> Estoque: card "Estoque baixo" / menu
    Estoque --> Consumo: menu
    Estoque --> Desperdicio: menu
    Estoque --> Movimentacoes: menu (ADMIN)
    Movimentacoes --> JanelaEntrada: "Registrar entrada"
    JanelaEntrada --> JanelaEtiqueta: entrada registrada
    JanelaEtiqueta --> Movimentacoes: "Fechar"
    Movimentacoes --> NotasFiscais: "Importar nota fiscal"
    Consumo --> JanelaConferencia: "Registrar consumo de N itens"
    JanelaConferencia --> Consumo: "Confirmar consumo" / "Voltar para editar"
    Desperdicio --> Desperdicio: "Registrar desperdício"
    Estoque --> Balanco: menu
    Balanco --> JanelaNovoBalanco: "Novo balanço"
    JanelaNovoBalanco --> Balanco: "Criar balanço"
    Relatorios --> Relatorios: "Recalcular" / "Exportar"
  }
  Area --> Login: "Sair" ou sessão expirada
```

### 2.6.2 Diálogo detalhado da tarefa T1 (consumo)

```mermaid
stateDiagram-v2
  [*] --> SemSelecao
  SemSelecao --> ComSelecao: toca "+" ou atalho em um cartão
  ComSelecao --> ComSelecao: ajusta outros itens / troca categoria
  ComSelecao --> SemSelecao: zera todas as quantidades
  ComSelecao --> Conferindo: "Registrar consumo de N itens"
  Conferindo --> ComSelecao: "Voltar para editar" (mantém a seleção)
  Conferindo --> Enviando: "Confirmar consumo"
  Enviando --> SemSelecao: sucesso (aviso e saldo atualizado)
  Enviando --> ComSelecao: erro de rede ou saldo insuficiente (mensagem, seleção preservada)
  Enviando --> ComSelecao: conflito 409 (outro aparelho alterou; dados recarregados)
```

### 2.6.3 Estilo de diálogo e decisões

| Decisão | Estilo | Justificativa |
|---|---|---|
| Navegação por **menu lateral** filtrado por perfil | Seleção por menu | Mostra apenas o que o perfil pode fazer; reduz erros e memória |
| Consumo por **manipulação direta** (cartões com + / −) | Manipulação direta | Sem digitação, adequado ao tablet e às mãos ocupadas |
| Entradas e cadastros por **formulário** em janela | Preenchimento de formulário | Dados estruturados (quantidade, valor, validade) com validação por campo |
| Ações críticas com **janela de confirmação** | Diálogo modal | Consumo, balanço, aceitar saldo e excluir do estoque pedem confirmação; previne erro |
| Retorno por **aviso (toast)** e mensagens com `role="alert"` | Feedback imediato | O usuário sabe se a ação deu certo; leitores de tela anunciam erros |
| Sincronização entre aparelhos (Server-Sent Events) | Atualização automática | Se outro aparelho altera o estoque, a tela se atualiza sem recarregar |
