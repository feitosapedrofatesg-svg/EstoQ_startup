# 1. Análise contextual e modelo de usuário

> Requisito de IHC: **Análise Contextual e Modelo de Usuário**
> Fontes usadas: planilha real de CMV de um restaurante (dez/2023 a jan/2024, 182 produtos, R$ 42.411,45 em compras), Constituição do Projeto, ERS (25 RF, 22 RNF, 12 histórias de usuário) e reuniões semanais da equipe, nas quais o *product owner* representou os usuários.

## 1.1 Problema observado

O restaurante analisado controlava o estoque em uma planilha semanal. A análise da planilha mostrou:

| Observação na planilha | Consequência para o usuário |
|---|---|
| Registra compras e contagem semanal, mas não a **validade** | Não sabe o que está perto de vencer; perde produto |
| Mesmo estoque mínimo para todos os itens | Alertas de reposição sem sentido |
| Confunde unidade com embalagem ("Arroz 5 kg", quantidade 2 = dois sacos) | Saldos e custos errados |
| Não registra **por que** algo foi perdido | Não consegue agir sobre o desperdício |
| CMV calculado à mão, uma vez por mês | Descobre o prejuízo tarde demais |

## 1.2 Contexto de uso

| Dimensão | Cozinha (operação) | Administração (escritório) | Nutricionista |
|---|---|---|---|
| **Onde** | Cozinha quente, úmida e barulhenta, perto da bancada e do estoque seco/câmara fria | Escritório ou caixa do restaurante | Escritório, visitas periódicas |
| **Quando** | Durante o preparo, inclusive no pico do almoço; balanço no fim do turno | Recebimento de mercadoria, fechamento semanal e mensal | Semanal ou mensal |
| **Dispositivo** | **Tablet** na parede ou na bancada (instalado como PWA) e celular | Computador (desktop/notebook) | Computador ou tablet |
| **Condições físicas** | Mãos molhadas ou com luva, pouco tempo, atenção dividida, luz forte | Atenção total, tempo para conferir | Atenção total |
| **Conhecimento** | Conhece os produtos, pouca familiaridade com sistemas e termos contábeis | Conhece custos e fornecedores; entende CMV | Conhece fichas técnicas, validade e perdas |
| **Conexão** | Internet do restaurante (o sistema exige conexão) | Internet | Internet |
| **Risco de erro** | Digitar quantidade errada ou registrar no produto errado | Lançar nota com custo errado | Interpretar relatório errado |

**Implicações de projeto derivadas do contexto**

1. Registro de consumo sem digitação: botões **+0,1 / +0,5 / +1 kg** e cartões por categoria (mãos ocupadas, pouco tempo).
2. Alvos de toque de no mínimo 44 px em telas de toque (`any-pointer: coarse`).
3. **Conferência antes de gravar** ("Conferir itens do consumo"), porque o erro na cozinha é frequente e caro.
4. Cada perfil vê **só o próprio menu**, o que reduz a carga cognitiva da cozinha.
5. Linguagem do dia a dia: "Disponível: 10 kg", "Sem saldo", "Abrir embalagem"; termos como CMV ficam na área de administração.
6. Interface responsiva de 320 px (celular) a 1440 px (desktop), sem rolagem horizontal.

## 1.3 Perfis de usuário (modelo de usuário)

| Perfil no sistema | Objetivo principal | Telas que usa | Frequência |
|---|---|---|---|
| `ADMIN` (Administração) | Controlar custo, compras e perdas; decidir reposição | Todas: Visão geral, Estoque, Consumo, Desperdício, Movimentações, Balanço, Relatórios e CMV, Catálogo, Usuários | Diária |
| `COZINHA` / `OPERACIONAL` | Registrar rápido o que usou, perdeu e contou | Estoque, Consumo, Desperdício, Balanço (o operacional também lança entradas) | Várias vezes por turno |
| `NUTRICIONISTA` | Acompanhar consumo, desperdício e CMV para ajustar cardápio | Visão geral, Relatórios e CMV | Semanal |

## 1.4 Personas

> As personas são **arquétipos fictícios**, construídos a partir dos perfis da ERS e do contexto observado na planilha. Não representam pessoas reais.

### Persona 1: Marta Souza, 46 anos, proprietária e gestora (perfil ADMIN)

- **Quem é:** dona de um restaurante de almoço executivo com 12 funcionários. Faz compras, paga fornecedores e fecha o caixa.
- **Tecnologia:** usa computador e celular para banco, WhatsApp e planilha; não gosta de sistemas complicados.
- **Objetivos:** saber quanto gastou com mercadoria (CMV) e se está dentro da meta de 30%; descobrir onde está perdendo dinheiro.
- **Frustrações:** a planilha leva horas no fim do mês; só descobre o prejuízo depois; não sabe quem jogou fora o quê.
- **Cenário:** na segunda-feira de manhã, abre a Visão geral, vê dois lotes vencendo e o CMV de 32%, acima da meta. Em Relatórios, descobre que a maior perda da semana foi "Sobra não aproveitada".
- **O que o EstoQ precisa oferecer:** painel com alertas e CMV diante da meta, relatórios exportáveis, histórico de quem fez cada movimentação.

### Persona 2: João Pereira, 29 anos, cozinheiro (perfil COZINHA)

- **Quem é:** cozinheiro do turno do almoço; trabalha sob pressão das 10h às 15h.
- **Tecnologia:** usa celular todos os dias, mas nunca usou sistema de estoque.
- **Objetivos:** registrar o que usou **sem parar o preparo**; saber se tem o ingrediente antes de começar.
- **Frustrações:** formulários com muitos campos; teclado pequeno com a mão molhada; medo de "estragar o sistema".
- **Cenário:** antes do pico, separa 2 kg de arroz e 1 kg de frango. No tablet da cozinha, toca em "Grãos", aperta "+1 kg" duas vezes no cartão do arroz, faz o mesmo no frango, toca "Registrar consumo de 2 itens", confere a lista e confirma. Leva menos de 20 segundos.
- **O que o EstoQ precisa oferecer:** cartões grandes, botões de incremento, saldo visível, conferência antes de gravar, mensagens claras quando não há saldo.

### Persona 3: Dra. Camila Rocha, 34 anos, nutricionista (perfil NUTRICIONISTA)

- **Quem é:** nutricionista terceirizada que atende três restaurantes.
- **Tecnologia:** confortável com computador e planilhas.
- **Objetivos:** reduzir o desperdício e ajustar porções e cardápio com base no consumo real.
- **Frustrações:** recebe dados incompletos e atrasados; não sabe o motivo das perdas.
- **Cenário:** uma vez por semana, entra no EstoQ, filtra o período em Relatórios e CMV, vê o desperdício por motivo e sugere reduzir a produção do prato com mais sobras.
- **O que o EstoQ precisa oferecer:** acesso somente de leitura às análises, desperdício por motivo, CMV por período.

## 1.5 Mapa de empatia resumido (cozinha)

| Pensa e sente | Ouve | Vê | Fala e faz |
|---|---|---|---|
| "Não tenho tempo para sistema." "E se eu errar?" | Pedidos do salão, chefe cobrando agilidade | Bancada cheia, tablet na parede, produtos com etiqueta de validade | Usa o produto mais à mão, não o que vence primeiro; anota no papel e esquece |
| **Dores:** pressa, mão ocupada, medo de errar | | | **Ganhos esperados:** registro em poucos toques, aviso do que vence primeiro, sem digitação |

## 1.6 Requisitos de usabilidade derivados

| ID | Requisito | Origem | Como foi atendido |
|---|---|---|---|
| RU1 | Registrar um item de consumo em até 3 interações | Persona João, ERS | Ajustar → Registrar → Confirmar |
| RU2 | Não exigir digitação na cozinha | Contexto (mãos ocupadas) | Botões de incremento e atalhos |
| RU3 | Mostrar saldo disponível antes da ação | Persona João | Selo "Disponível: X" em cada cartão |
| RU4 | Impedir consumo de lote vencido | Planilha (sem validade) | Vencidos ficam fora do saldo disponível |
| RU5 | Exibir o CMV diante da meta | Persona Marta | Barra "Atual × Meta" na Visão geral e em Relatórios |
| RU6 | Registrar o motivo de cada perda | Persona Camila | Campo "Motivo" obrigatório no desperdício |
| RU7 | Funcionar em tablet e celular | Contexto | Layout responsivo e PWA |
