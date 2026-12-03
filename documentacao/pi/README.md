# Projeto Integrador: artefatos de IHC, MCS e testes do EstoQ

**Equipe:** Lucas Mendes Lima (gerente do projeto), Ítalo Schimitel (*product owner*), Pedro Henrique Silva Feitosa (desenvolvimento e gerência de configuração)
**Sistema publicado:** https://estoq.site
**Repositório:** https://github.com/feitosapedrofatesg-svg/EstoQ_startup

## Onde está cada requisito

### Requisitos de IHC

| Requisito do professor | Artefato |
|---|---|
| Análise Contextual e Modelo de Usuário | [ihc/01-analise-contextual-e-modelo-de-usuario.md](ihc/01-analise-contextual-e-modelo-de-usuario.md): contexto de uso, perfis, 3 personas, mapa de empatia, requisitos de usabilidade |
| Modelagem de Tarefas e Projeto de Diálogo | [ihc/02-modelagem-de-tarefas-e-projeto-de-dialogo.md](ihc/02-modelagem-de-tarefas-e-projeto-de-dialogo.md): HTA de 5 tarefas, diagramas de diálogo e estilos de interação |
| Prototipação (baixa, média e alta fidelidade) | [ihc/03-prototipacao.md](ihc/03-prototipacao.md): 5 telas nos 3 níveis + evolução entre eles |
| Heurísticas de Nielsen | [ihc/04-avaliacao-heuristica-nielsen.md](ihc/04-avaliacao-heuristica-nielsen.md): aplicação das 10 heurísticas e avaliação com severidade |
| Acessibilidade | [ihc/05-acessibilidade.md](ihc/05-acessibilidade.md): checklist WCAG 2.2 AA com evidências e correções |

### Requisitos de MCS

| Requisito do professor | Artefato |
|---|---|
| Registro e classificação de Change Request (mín. 5) | [mcs/02-solicitacoes-de-mudanca.md](mcs/02-solicitacoes-de-mudanca.md): **9 CRs** |
| Avaliação de impacto e fluxo de aprovação do CCB | [mcs/01-processo-de-gestao-de-mudancas-e-ccb.md](mcs/01-processo-de-gestao-de-mudancas-e-ccb.md) + análise de impacto em cada CR + [mcs/ata-ccb-2026-12.md](mcs/ata-ccb-2026-12.md) |
| Controle de versão e gestão de ICs | [mcs/03-itens-de-configuracao-e-controle-de-versao.md](mcs/03-itens-de-configuracao-e-controle-de-versao.md): 13 ICs, branches, commits, baselines e tags |
| Qualidade de código, modularização e documentação técnica | [mcs/06-qualidade-modularizacao-e-documentacao.md](mcs/06-qualidade-modularizacao-e-documentacao.md) |
| Arquitetura e registros de decisão | [Documento de Arquitetura (DAS)](EstoQ_DAS_e_ADR/EstoQ_DAS_Documento_de_Arquitetura.pdf) · [Registros de Decisão (ADR)](EstoQ_DAS_e_ADR/EstoQ_ADR_Registros_de_Decisao.pdf) |
| Processo de auditoria e testes de regressão | [mcs/04-auditoria-e-regressao.md](mcs/04-auditoria-e-regressao.md): checklist FCA/PCA, suíte de regressão e relatório de auditoria |
| Link do repositório (commits, branches e pull requests) | [mcs/05-fluxo-git-e-pull-requests.md](mcs/05-fluxo-git-e-pull-requests.md) · [commits](https://github.com/feitosapedrofatesg-svg/EstoQ_startup/commits/dev) · [branches](https://github.com/feitosapedrofatesg-svg/EstoQ_startup/branches/all) · [pull requests](https://github.com/feitosapedrofatesg-svg/EstoQ_startup/pulls?q=is%3Apr) |

### Testes funcionais do PI

| Requisito do professor | Artefato |
|---|---|
| Testes unitários | `backend/src/test/java` (18 classes unitárias) |
| Testes de integração | `backend/src/test/java` (18 classes `*IntegrationTest`, API HTTP real + banco) |
| Testes de sistema (fim a fim) | `frontend/e2e/fluxo-completo.spec.ts`: cadastro → login → produto → entrada → consumo → desperdício → balanço → CMV |
| Plano, resultados e rastreabilidade | [testes/PLANO_DE_TESTES.md](testes/PLANO_DE_TESTES.md) |
