# 3. Controle de versão e gestão de Itens de Configuração (ICs)

> Requisito de MCS: **Controle de Versão e Gestão de Itens de Configuração (ICs)**
> Repositório: https://github.com/feitosapedrofatesg-svg/EstoQ_startup

## 3.1 Ferramentas

| Necessidade | Ferramenta |
|---|---|
| Controle de versão | Git + GitHub |
| Revisão de mudanças | Pull requests no GitHub, com modelo em `.github/pull_request_template.md` |
| Integração contínua | GitHub Actions (`.github/workflows/validacao.yml`) |
| Versão do banco de dados | Flyway (migrações `V1` a `V21`, em SQL e Java) |
| Dependências | Maven (`backend/pom.xml`) e npm (`frontend/package-lock.json`) |
| Ambientes | Vercel (front), Render (servidor) e Supabase (banco), com arquivos `render.yaml`, `render.homologacao.yaml` e `vercel.base.json` versionados |

## 3.2 Identificação dos Itens de Configuração

| ID | Item de Configuração | Tipo | Localização no repositório | Responsável | Como é versionado |
|---|---|---|---|---|---|
| IC-01 | Documento oficial do projeto (TAP, ERS, diagramas, protótipos) | Documento | Entregue à disciplina; constituição em `documentacao/EstoQ_Constituicao_do_Projeto_v1.0.docx` | Lucas | Versão no nome do arquivo + commit |
| IC-02 | Código do servidor (API Spring Boot) | Código-fonte | `backend/src/main/java` | Pedro | Git + tag |
| IC-03 | Código do front-end (React + TypeScript) | Código-fonte | `frontend/src` | Pedro | Git + tag |
| IC-04 | Testes automatizados | Código-fonte | `backend/src/test`, `frontend/tests`, `frontend/e2e`, `scripts/tests` | Pedro | Git + tag |
| IC-05 | Esquema do banco de dados | Migrações | `backend/src/main/resources/db/migration` (SQL) e `backend/src/main/java/db/migration` (Java) | Pedro | Flyway (número da migração) |
| IC-06 | Configuração de infraestrutura e implantação | Configuração | `render.yaml`, `render.homologacao.yaml`, `frontend/vercel.base.json`, `frontend/vercel.mjs`, `docker-compose.yml`, `.env.example`, `keepalive/` | Pedro | Git |
| IC-07 | Requisitos (ERS) e Constituição | Documento | `documentacao/CONSTITUICAO.md`, `documentacao/CONTRATO_DESENVOLVIMENTO.md` | Ítalo | Git |
| IC-08 | Protótipos e artefatos de IHC | Documento / imagem | `documentacao/pi/ihc/` | Lucas | Git |
| IC-09 | Scripts de operação (seed, limpeza, auditoria, medição) | Script | `scripts/` | Pedro | Git |
| IC-10 | Documentação técnica | Documento | `README.md`, `documentacao/*.md`, `apis/` | Equipe | Git |
| IC-11 | Artefatos de gerência de configuração e testes | Documento | `documentacao/pi/mcs/`, `documentacao/pi/testes/` | Ítalo | Git |
| IC-12 | Pipeline de integração contínua | Configuração | `.github/workflows/validacao.yml` | Pedro | Git |
| IC-13 | Dependências de terceiros | Configuração | `backend/pom.xml`, `frontend/package.json`, `frontend/package-lock.json` | Pedro | Git + verificação de vulnerabilidades na CI |

**Itens que não entram no repositório (e por quê):** senhas, chaves e *tokens* (ficam só nas variáveis de ambiente do Render e da Vercel; o repositório tem apenas `.env.example`); dados reais de restaurantes e notas fiscais (LGPD).

## 3.3 Estratégia de branches

```mermaid
gitGraph
  commit id: "scaffold"
  branch dev
  checkout dev
  commit id: "feat(...)"
  branch feature/CR-009-acessibilidade
  checkout feature/CR-009-acessibilidade
  commit id: "feat(...) (CR-009)"
  checkout dev
  merge feature/CR-009-acessibilidade id: "PR #2"
  branch homologacao
  checkout homologacao
  commit id: "validação"
  checkout main
  merge homologacao id: "PR → main" tag: "v1.0.0"
```

| Branch | Função | Quem pode enviar | Regra |
|---|---|---|---|
| `main` | Produção (https://estoq-oficial.vercel.app) | Só por pull request vindo de `homologacao` | CI verde + 1 aprovação + auditoria |
| `homologacao` | Ambiente de testes com dados fictícios | Só por pull request vindo de `dev` | CI verde + validação em homologação |
| `dev` | Integração do desenvolvimento | Por pull request das branches de trabalho | CI verde + 1 aprovação |
| `feature/CR-xxx-...` | Nova funcionalidade ou melhoria | Autor da CR | Nasce de `dev` |
| `fix/CR-xxx-...` | Correção | Autor da CR | Nasce de `dev` |
| `test/CR-xxx-...` | Testes | Autor da CR | Nasce de `dev` |
| `docs/...` | Documentação | Qualquer integrante | Nasce de `dev` |
| `hotfix/CR-xxx-...` | Emergência em produção | Gerente de configuração | Nasce de `main`; volta para `main` e `dev` |

**Recomendação:** ativar no GitHub (Settings → Branches → *Branch protection rules*) a proteção de `main` e `homologacao`: exigir pull request, exigir 1 aprovação e exigir que a verificação "Validação" passe.

## 3.4 Padrão de commits

O repositório segue *Conventional Commits* (180 dos 197 commits até 27/11/2026):

```
<tipo>(<escopo>): <descrição no imperativo> (CR-xxx)
```

| Tipo | Uso | Exemplo real |
|---|---|---|
| `feat` | Funcionalidade | `feat(auth): adiciona login e cadastro com Google` |
| `fix` | Correção | `fix(estoque): controla bebidas por unidade e converte historico` |
| `docs` | Documentação | `docs(homologacao): registra migração backend para virgínia` |
| `test` | Testes | `test(e2e): adiciona teste de sistema do fluxo completo (CR-008)` |
| `refactor`, `style`, `perf` | Melhoria sem mudar comportamento | `style(tema): aplica cores Nutrigo e tipografia Poppins sem mudar medidas` |
| `chore`, `ci`, `infra` | Manutenção e ambiente | `chore(supabase): prepara banco vazio e acesso inicial da plataforma` |
| `merge` | Integração entre branches | `merge: promove itens 5 e 6 para produção` |

## 3.5 Versionamento e baselines

Versionamento semântico: `MAIOR.MENOR.CORREÇÃO`. Cada baseline é um estado aprovado e auditado, marcado com uma **tag anotada** no Git.

| Baseline | Tag | Commit | Data | O que congela |
|---|---|---|---|---|
| BL-0 Funcional | `v0.1.0` | `49cbcb8` | 11/09/2026 | Constituição do projeto e contrato do back-end aprovados |
| BL-1 Primeira produção | `v0.2.0` | `1276366` | 15/09/2026 | Front-end e infraestrutura integrados em `main` |
| BL-2 Homologação | `v0.3.0` | `9b644ce` | 21/10/2026 | Ambiente de homologação e evidências de desempenho |
| BL-3 Produção estável | `v0.9.0` | `c62e609` | 26/11/2026 | Estado de `main` usado no artigo científico |
| BL-4 Entrega do PI | `v1.0.0` | *(após o merge das CR-008 e CR-009)* | ___/12/2026 | Versão auditada da entrega final |

### Como criar as tags (gerente de configuração)

```bash
git fetch --all
git tag -a v0.1.0 49cbcb8 -m "BL-0 Funcional: constituição e contrato aprovados"
git tag -a v0.2.0 1276366 -m "BL-1 Primeira produção: front e infraestrutura em main"
git tag -a v0.3.0 9b644ce -m "BL-2 Homologação: ambiente e evidências"
git tag -a v0.9.0 c62e609 -m "BL-3 Produção estável usada no artigo"
git push origin --tags
# Depois da auditoria final:
git checkout main && git pull
git tag -a v1.0.0 -m "BL-4 Entrega do PI (CR-001 a CR-009)"
git push origin v1.0.0
```

Em seguida, criar uma *Release* no GitHub para `v1.0.0` (aba Releases → *Draft a new release*), colando o resumo das CRs incluídas.

## 3.6 Situação atual do repositório (levantamento de 30/11/2026)

| Item | Situação |
|---|---|
| Commits | 197, padrão Conventional Commits |
| Branches | `main`, `homologacao`, `dev` |
| Pull requests | **0** até 30/11: as integrações foram feitas por merge local. A partir da CR-008, toda integração passa por pull request (ver [`05-fluxo-git-e-pull-requests.md`](05-fluxo-git-e-pull-requests.md)) |
| Tags / releases | **0** até 30/11: criar conforme 3.5 |
| CI | Ativa em pushes e pull requests para as três branches |
