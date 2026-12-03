# Plano e relatório de testes do EstoQ

Este documento mostra como o EstoQ é testado em três níveis: **unitário**, **integração** e **sistema (fim a fim)**. Ele atende ao requisito de testes funcionais do Projeto Integrador e serve também de **suíte de regressão** do processo de Gerência de Configuração (ver [`../mcs/04-auditoria-e-regressao.md`](../mcs/04-auditoria-e-regressao.md)).

## 1. Visão geral

| Nível | Ferramenta | Onde fica | O que simula | Quantidade |
|---|---|---|---|---|
| Unitário | JUnit 5 + Mockito | `backend/src/test/java` (classes `*Test` sem contexto Spring) | Uma classe ou regra isolada, sem banco nem HTTP | 18 classes |
| Integração | JUnit 5 + Spring Boot Test + MockMvc | `backend/src/test/java` (classes `*IntegrationTest`) | API HTTP real + Spring Security + JPA + banco embarcado | 18 classes |
| Interface (componente) | Playwright | `frontend/tests/*.spec.ts` | Telas reais no navegador, com a API **simulada** | 184 testes |
| **Sistema (fim a fim)** | Playwright | `frontend/e2e/fluxo-completo.spec.ts` | Navegador → servidor real → PostgreSQL real, **nada simulado** | 1 fluxo, 8 etapas |
| Infraestrutura | Node `--test` e Python `unittest` | `frontend/scripts`, `scripts/tests` | Configuração da Vercel, scripts de seed, limpeza e medição | 5 + 16 |

Todos os testes de servidor e de interface rodam automaticamente na integração contínua (`.github/workflows/validacao.yml`) a cada *push* e a cada *pull request* para `dev`, `homologacao` e `main`.

## 2. Testes unitários

Testam uma regra de negócio isolada. Exemplos do repositório:

| Classe | O que garante |
|---|---|
| `DominioTest` | Conversão de unidades, lote nunca negativo, item que vence hoje ainda disponível e ontem vencido |
| `ReposicaoSugeridaTest` | Cálculo da sugestão de reposição a partir dos parâmetros de estoque |
| `AssociadorCategoriaNotaTest` | Itens de nota fiscal são classificados na categoria certa (arroz → Grãos) |
| `ImagemNotaTest` | Leitura de nota por foto (OCR) aceita imagens completas e recusa incompletas |
| `LayoutRelatorioPdfTest` | O PDF dos relatórios mantém totais e colunas |

## 3. Testes de integração

Sobem a aplicação Spring inteira e chamam a API por HTTP, com sessão, CSRF e banco. Exemplos:

| Classe | Fluxo verificado |
|---|---|
| `EstoqueIntegrationTest` | Entrada gera lote; consumo segue PVPS (vence primeiro, sai primeiro); embalagem aberta; vencidos fora do saldo; conflito de versão (HTTP 409) |
| `BalancoCmvIntegrationTest` | Balanço com diferença gera ajuste; CMV = estoque inicial + compras − estoque final |
| `ConcorrenciaIntegrationTest` | Duas *threads* consomem o mesmo lote: uma é aceita, a outra recebe conflito, sem perda de atualização |
| `TenantIsolamentoIntegrationTest` | Um restaurante não lê nem altera dados de outro |
| `SecurityIntegrationTest`, `LoginAttemptIntegrationTest` | Perfis, CSRF e bloqueio após 5 tentativas de login |
| `NotaFiscalIntegrationTest` | Importação de nota fiscal sem duplicar estoque |

### Resultado da última execução completa

| Item | Valor |
|---|---|
| Data | 27/11/2026 |
| Versão (commit) | `db057a5` (branch `dev`) |
| Ambiente | Java Temurin 21.0.12, Maven 3.9.16, Linux |
| Testes | **244 executados, 241 aprovados, 0 falhas, 0 erros, 3 ignorados** |
| Ignorados | 3 testes que dependem de OCR (Tesseract) ou de notas fiscais reais, ausentes no ambiente |
| Cobertura (JaCoCo) | **88,6% das instruções e 68,7% dos ramos**; relatórios e CMV: 97,1% e 85,4%; lotes: 89,9% e 69,1% |
| Observação | Neste ambiente a JVM só concluiu com `-XX:+UseSerialGC`; a execução padrão foi interrompida por falha nativa da JVM, sem teste reprovado |

## 4. Testes de interface (componente)

Os 184 testes Playwright de `frontend/tests` abrem as telas reais no navegador e verificam comportamento, acessibilidade (contraste AA, rótulos), responsividade (320, 390 e 1440 px) e regras de tela. Eles usam **API simulada** (`page.route`), por isso são rápidos e determinísticos, mas **não** provam a integração com o servidor. Essa lacuna é coberta pelo teste de sistema abaixo.

Última execução: 30/11/2026, branch `feature/CR-009-acessibilidade`, **184 aprovados**.

## 5. Teste de sistema (fim a fim)

Arquivo: `frontend/e2e/fluxo-completo.spec.ts` · Configuração: `frontend/playwright.e2e.config.ts`

Simula **o fluxo completo de um restaurante novo**, sem nenhuma simulação de API:

| Etapa | Ação na interface | Verificação |
|---|---|---|
| 1 | Cadastro do restaurante em `/registro` | Servidor aceita o cadastro e redireciona ao login |
| 2 | Login com a conta criada | Abre a Visão geral (`/dashboard`) |
| 3 | Novo produto no Catálogo (categoria Grãos, KG) | API devolve o produto com `id` |
| 4 | Entrada de 10 kg por R$ 50,00 com validade | Lote criado e etiqueta oferecida |
| 5 | Consumo de 2 kg pela tela da cozinha | Conferência e baixa no servidor |
| 6 | Desperdício de 1 kg (deterioração) | Saldo disponível antes era 8 kg; perda registrada |
| 7 | Balanço geral: sistema 7 kg, contagem 6,5 kg | Diferença −0,5 kg, confirmação e ajuste de estoque |
| 8 | Estoque e Relatórios e CMV do dia | Saldo 6,5 kg e **CMV = 0 + 50,00 − 32,50 = R$ 17,50** |

### Como executar

Pré-requisitos: Docker, Java 21, Maven, Node 20+ e as dependências do front (`npm ci`).

```bash
# 1. Banco PostgreSQL (raiz do repositório)
docker compose up -d postgres

# 2. Servidor real, perfil dev, porta 8083 (outro terminal)
cd backend
mvn spring-boot:run -Dspring-boot.run.profiles=dev
# se a JVM cair com SIGSEGV neste computador:
# JAVA_TOOL_OPTIONS="-XX:+UseSerialGC" mvn spring-boot:run -Dspring-boot.run.profiles=dev

# 3. Teste de sistema (outro terminal); o Playwright sobe o Vite sozinho
cd frontend
npx playwright install chromium   # só na primeira vez
npx playwright test -c playwright.e2e.config.ts
npx playwright show-report playwright-report-e2e   # relatório com capturas de cada etapa
```

O teste cria um restaurante com nome e e-mail únicos a cada execução (`Restaurante E2E <código>`), então pode ser repetido sem limpar o banco. Ele **nunca** deve apontar para a produção.

### Evidência para a apresentação

O relatório HTML (`playwright-report-e2e`) guarda capturas e o *trace* de cada etapa. Recomenda-se anexar à entrega a captura final da tela de CMV e o resumo do terminal com `1 passed`.

Em 03/12/2026, a CR-008 concluiu as oito etapas contra o Spring Boot e um PostgreSQL local, com **1 passed**, saldo de **6,5 kg** e CMV de **R$ 17,50**. Em homologação, o servidor aceitou o cadastro e exigiu confirmação por e-mail, etapa que depende de uma caixa de entrada acessível. Os relatórios [local](CR-008-RESULTADO-LOCAL.md) e [de homologação](CR-008-RESULTADO-HOMOLOGACAO.md) acompanham o PR da CR-008.

## 6. Rastreabilidade: requisitos × testes

| Requisito (ERS) | Unitário | Integração | Interface | Sistema |
|---|:-:|:-:|:-:|:-:|
| Cadastro e acesso por perfil | | ✔ | ✔ | ✔ |
| Entrada gera lote com validade e custo | | ✔ | ✔ | ✔ |
| Baixa por validade (PVPS) e embalagem aberta | ✔ | ✔ | ✔ | ✔ |
| Desperdício com motivo e valor | | ✔ | ✔ | ✔ |
| Balanço físico com ajuste | | ✔ | ✔ | ✔ |
| CMV pelo histórico de movimentações | | ✔ | ✔ | ✔ |
| Isolamento entre restaurantes | | ✔ | ✔ | |
| Concorrência (bloqueio otimista) | | ✔ | ✔ | |
| Importação de nota fiscal | ✔ | ✔ | ✔ | |
| Acessibilidade e responsividade | | | ✔ | |
