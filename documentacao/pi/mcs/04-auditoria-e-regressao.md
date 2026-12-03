# 4. Processo de auditoria e testes de regressão

> Requisito de MCS: **Processo de Auditoria e Testes de Regressão**

## 4.1 Quando auditar

| Momento | Tipo de auditoria | Responsável |
|---|---|---|
| Antes de todo pull request `homologacao → main` | Auditoria de configuração **funcional (FCA)** e **física (PCA)** com o checklist 4.3 | Lucas (presidente do CCB) |
| Antes de criar uma tag de baseline | Auditoria completa + suíte de regressão completa | Lucas + Pedro |
| Mudança de segurança ou de dados históricos | Auditoria específica (ex.: `REVISAO_SEGURANCA_2026_10_18.md`, `scripts/AuditarEmbalagens.java`) | Pedro |

- **Auditoria funcional (FCA):** o que foi entregue corresponde ao que as CRs aprovadas e a ERS pedem? Os testes comprovam?
- **Auditoria física (PCA):** os ICs da baseline estão no repositório, na versão certa, com a documentação atualizada, e o sistema compila a partir deles?

## 4.2 Suíte de regressão

A regressão garante que uma mudança não quebrou o que já funcionava. No EstoQ ela é **automatizada em camadas**:

| Camada | O que roda | Quando | Critério de aprovação |
|---|---|---|---|
| R1 – CI automática | `mvn test` (244 testes do servidor), `npm test` (184 testes de interface), testes de infraestrutura, `npm audit` e verificação de vulnerabilidades (OSV) | A cada *push* e *pull request* para `dev`, `homologacao` e `main` | 0 falhas, 0 erros, nenhuma vulnerabilidade alta |
| R2 – Teste de sistema | `frontend/e2e/fluxo-completo.spec.ts` contra servidor e banco reais | Antes de cada PR `homologacao → main` | `1 passed` e CMV final de R$ 17,50 |
| R3 – Homologação | Navegação manual nas 5 telas principais em `homologacao`, em 3 larguras (1440, 768 e 390 px) | Antes de cada PR `homologacao → main` | Sem erro de JavaScript, sem estouro de layout |
| R4 – Pós-implantação | Acesso à produção, login e Visão geral | Depois do merge em `main` | Sistema responde e os dados estão íntegros |

**Seleção de regressão por CR:** além da suíte completa, cada CR indica no formulário os testes que exercitam diretamente a parte alterada (campo "Verificação").

## 4.3 Checklist de auditoria de configuração

Copiar esta tabela no pull request `homologacao → main` e marcar cada item.

| # | Verificação | Tipo | ✔ |
|---|---|---|:-:|
| A1 | Toda mudança incluída tem uma CR aprovada (número no título do PR e nos commits) | FCA | ☐ |
| A2 | O comportamento entregue confere com a descrição da CR e com a ERS | FCA | ☐ |
| A3 | A CI (R1) está verde no último commit | FCA | ☐ |
| A4 | O teste de sistema (R2) passou nesta versão | FCA | ☐ |
| A5 | A homologação (R3) foi feita e registrada | FCA | ☐ |
| A6 | Os testes indicados no campo "Verificação" de cada CR foram executados | FCA | ☐ |
| A7 | Todos os ICs alterados estão no repositório (nenhum arquivo só na máquina de alguém) | PCA | ☐ |
| A8 | Migrações do banco numeradas em sequência, sem editar migração já aplicada | PCA | ☐ |
| A9 | `HISTORICO_DE_MUDANCAS.md` e documentos afetados atualizados | PCA | ☐ |
| A10 | Nenhum segredo (senha, chave, *token*) no código ou no histórico | PCA | ☐ |
| A11 | Dependências sem vulnerabilidade alta (`npm audit`, OSV) | PCA | ☐ |
| A12 | O sistema compila do zero a partir do repositório (`mvn package`, `npm ci && npm run build`) | PCA | ☐ |
| A13 | Pull request revisado e aprovado por um integrante diferente do autor | Processo | ☐ |
| A14 | Tag e baseline definidas para a versão | Processo | ☐ |

## 4.4 Relatório da auditoria da baseline candidata (27/11 a 30/11/2026)

| Item | Resultado | Evidência |
|---|---|---|
| Versão auditada | `db057a5` (branch `dev`/`homologacao`, 27/11/2026) | `git log` |
| R1 – Servidor | ✔ **244 testes: 241 aprovados, 0 falhas, 0 erros, 3 ignorados** (dependem de OCR e notas reais) | Relatório de testes de 27/11/2026, Java 21.0.12, Maven 3.9.16 |
| R1 – Cobertura | ✔ 88,6% das instruções e 68,7% dos ramos (JaCoCo) | `backend/target/site/jacoco` na execução de 27/11 |
| R1 – Interface | ✔ 184 testes aprovados (30/11, com a CR-009 aplicada) | Execução local do Playwright |
| R2 – Sistema | ☐ Pendente: executar depois do merge da CR-008 | `frontend/e2e/fluxo-completo.spec.ts` |
| A1 – CRs | ✔ CR-001 a CR-007 registradas (retroativas); CR-008 e CR-009 em análise | `02-solicitacoes-de-mudanca.md` |
| A10 – Segredos | ✔ O repositório traz apenas `.env.example`; segredos ficam no Render e na Vercel | Revisão do repositório |
| A11 – Dependências | ✔ Verificação de vulnerabilidades ativa na CI (`npm audit` e OSV) | `.github/workflows/validacao.yml` |
| A13 – Revisão por PR | ✘ **Não conforme até 30/11**: nenhuma integração passou por pull request | GitHub: 0 PRs. Ação corretiva: CR-008 e CR-009 já seguem o fluxo com PR |
| A14 – Baselines | ✘ **Não conforme até 30/11**: nenhuma tag | Ação corretiva: criar as tags da seção 3.5 |
| Observação técnica | Neste ambiente, a JVM só concluiu a suíte com `-XX:+UseSerialGC`; sem teste reprovado. Registro de erro assíncrono (`NullPointerException` em `ConfirmacaoEmailService.limparExpirados`, relógio simulado nos testes) não contado como falha | Relatório de testes de 27/11 |

**Parecer:** a baseline candidata está **funcionalmente conforme** (testes e cobertura). As não conformidades são de **processo** (revisão por PR e tags) e já têm ação corretiva definida. A tag `v1.0.0` só deve ser criada depois de A13, A14 e R2 estarem marcados.

## 4.5 Auditorias específicas já realizadas

| Data | Auditoria | Resultado | Documento |
|---|---|---|---|
| 18/10/2026 | Revisão de segurança (fuso, permissões, último ADMIN, auditoria administrativa, dependências) | Correções aplicadas e *scanner* de dependências incluído na CI | `documentacao/REVISAO_SEGURANCA_2026_10_18.md` |
| 21/10/2026 | Homologação detalhada com medição de latência | 80 consultas com sucesso; tempo máximo de 1,74 s (critério: < 2 s) | `documentacao/HOMOLOGACAO_DETALHADA_2026_10_21.md`, `documentacao/evidencias/` |
| 23/10/2026 | Incidente de implantação em homologação | Causa e correção registradas | `documentacao/INCIDENTE_2026_10_23_DEPLOY_HOMOLOGACAO.md` |
| 02/11/2026 | Auditoria somente leitura de embalagens e unidades (CR-005) | Nenhuma correção automática de saldo; incertezas preservadas | `scripts/AuditarEmbalagens.java`, `scripts/resumir_auditoria_embalagens.py` |
