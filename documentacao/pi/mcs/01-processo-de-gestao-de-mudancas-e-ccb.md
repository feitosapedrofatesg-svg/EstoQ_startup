# 1. Processo de gestão de mudanças e Comitê de Controle de Configuração (CCB)

> Requisito de MCS: **Registro e Classificação de Solicitação de Mudança** e **Avaliação de Impacto e Fluxo de aprovação do Comitê CCB**
> Base: IEEE Std 828-2012 (Gerência de Configuração em Engenharia de Sistemas e Software) e MPS.BR, processo GCO.

## 1.1 Objetivo

Garantir que **nenhuma alteração** em um Item de Configuração (código, banco, documentação, ambiente) entre na `main` sem ser **registrada, classificada, analisada, aprovada, implementada em branch própria, revisada em pull request, testada e auditada**.

## 1.2 Papéis

| Papel | Quem | Responsabilidades |
|---|---|---|
| **Presidente do CCB / Gerente do projeto** | Lucas Mendes Lima | Convoca o CCB, conduz a análise de impacto (prazo, custo, risco), registra a decisão em ata |
| **Product Owner** | Ítalo Schimitel | Representa os usuários (cozinha, administração, nutricionista); define a prioridade e o valor da mudança |
| **Gerente de configuração / Desenvolvedor** | Pedro Henrique Silva Feitosa | Analisa o impacto técnico, cria a branch, implementa, abre o pull request, mantém as baselines e as tags |
| **Consultor** (sem voto) | Prof. orientador | Orienta em mudanças de escopo do Projeto Integrador |
| **Solicitante** | Qualquer pessoa: equipe, professor, restaurante usuário | Abre a solicitação (CR) |

**Regra de quórum:** o CCB decide com pelo menos 2 dos 3 membros votantes. Quem implementa não pode ser o único a aprovar a própria mudança. O pull request precisa da aprovação de **outro** integrante.

## 1.3 Classificação de uma solicitação

| Critério | Valores |
|---|---|
| **Tipo** | **Corretiva** (corrige defeito) · **Adaptativa** (ambiente, infraestrutura, legislação) · **Evolutiva** (nova funcionalidade) · **Perfectiva** (melhora algo que já funciona: usabilidade, desempenho, código) · **Preventiva** (evita problema futuro: testes, segurança) |
| **Prioridade** | Alta · Média · Baixa |
| **Impacto** | **Baixo**: 1 IC, sem mudança de banco nem de requisito · **Médio**: vários ICs ou mudança de interface · **Alto**: requisito, arquitetura, banco de dados, segurança ou ambiente de produção |
| **Urgência** | Normal · Emergencial (defeito em produção que impede o uso) |

## 1.4 Fluxo de aprovação

```mermaid
flowchart TD
  A([Solicitante identifica a necessidade]) --> B[1. Registrar a CR<br/>formulário em 02-solicitacoes-de-mudanca.md]
  B --> C[2. Classificar<br/>tipo, prioridade, impacto, urgência]
  C --> D[3. Análise de impacto<br/>ICs afetados, esforço, risco, testes]
  D --> E{Impacto?}
  E -- Baixo --> F[Aprovação simplificada<br/>PO + Gerente de projeto]
  E -- Médio ou Alto --> G[Reunião do CCB<br/>votação e ata]
  F --> H{Decisão}
  G --> H
  H -- Rejeitada --> R([Encerrada com justificativa])
  H -- Adiada --> P([Volta ao backlog com nova data])
  H -- Aprovada --> I[4. Branch feature/CR-xxx a partir de dev]
  I --> J[5. Implementação + testes]
  J --> K[6. Pull request para dev<br/>CI verde + revisão de outro integrante]
  K -- Ajustes pedidos --> J
  K -- Aprovado --> L[7. Merge em dev]
  L --> M[8. PR dev → homologacao<br/>validação em homologação]
  M --> N[9. PR homologacao → main<br/>auditoria + regressão]
  N --> O[10. Tag de versão e atualização da baseline]
  O --> Q([CR concluída])

  G -. emergência .-> X[Correção emergencial hotfix/CR-xxx<br/>aprovação posterior do CCB em até 48 h]
  X --> K
```

## 1.5 Estados de uma CR

```mermaid
stateDiagram-v2
  [*] --> Registrada
  Registrada --> EmAnalise: classificada
  EmAnalise --> Aprovada: CCB aprova
  EmAnalise --> Rejeitada: CCB rejeita
  EmAnalise --> Adiada: CCB adia
  Adiada --> EmAnalise: nova data
  Aprovada --> EmImplementacao: branch criada
  EmImplementacao --> EmVerificacao: pull request aberto
  EmVerificacao --> EmImplementacao: revisão pede ajustes ou CI falhou
  EmVerificacao --> Concluida: merge em main + auditoria
  Rejeitada --> [*]
  Concluida --> [*]
```

## 1.6 Rastreabilidade obrigatória

Cada CR deve ser encontrável em todos os pontos do fluxo pelo seu número:

| Onde | Como citar a CR |
|---|---|
| Branch | `feature/CR-009-acessibilidade`, `fix/CR-010-...`, `hotfix/CR-011-...` |
| Commit | `feat(balanco): nome acessível no botão de contagem (CR-009)` |
| Pull request | Título começa com `[CR-009]`; o corpo segue o modelo `.github/pull_request_template.md` |
| Histórico | Entrada em `documentacao/HISTORICO_DE_MUDANCAS.md` |
| Auditoria | Linha da CR no relatório de auditoria ([`04-auditoria-e-regressao.md`](04-auditoria-e-regressao.md)) |

## 1.7 Registros retroativos

O projeto adotou o fluxo `dev → homologacao → main` desde o início, mas as primeiras mudanças foram decididas em reunião e registradas apenas nos commits e no `HISTORICO_DE_MUDANCAS.md`, sem formulário próprio. As CR-001 a CR-007 foram **formalizadas depois**, a partir dessas evidências (commit, documento, data), e estão marcadas como **retroativas**. A partir da CR-008, todas as mudanças passam pelo fluxo completo descrito acima, com pull request.
