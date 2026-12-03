# 5. Fluxo de trabalho com Git e pull requests

> Requisito de MCS: **Link do repositório para validação de commits, branches e pull requests**
> Repositório: https://github.com/feitosapedrofatesg-svg/EstoQ_startup
> Pull requests: https://github.com/feitosapedrofatesg-svg/EstoQ_startup/pulls?q=is%3Apr

## 5.1 Regra geral

**Ninguém envia direto para `dev`, `homologacao` ou `main`.** Todo trabalho nasce em uma branch própria, a partir de `dev`, e volta por pull request (PR) revisado por outro integrante. As promoções `dev → homologacao → main` também são feitas por PR.

```mermaid
flowchart LR
  F1[feature/CR-008] -- PR + revisão --> D[dev]
  F2[feature/CR-009] -- PR + revisão --> D
  F3[docs/ihc] -- PR + revisão --> D
  D -- PR de promoção --> H[homologacao]
  H -- PR + auditoria + regressão --> M[main]
  M -- tag --> T((v1.0.0))
```

## 5.2 Passo a passo para cada mudança

### 1. Preparar (uma vez por computador)

```bash
git clone https://github.com/feitosapedrofatesg-svg/EstoQ_startup.git
cd EstoQ_startup
git config user.name  "Seu Nome Completo"
git config user.email "seu-email-do-github@exemplo.com"
```

> Para o professor ver a contribuição de cada um, cada integrante precisa ser **colaborador** do repositório (Settings → Collaborators) e commitar com o **próprio** e-mail cadastrado no GitHub.

### 2. Criar a branch a partir de `dev`

```bash
git checkout dev
git pull origin dev
git checkout -b feature/CR-009-acessibilidade
```

### 3. Commitar com o número da CR

```bash
git add <arquivos>
git commit -m "feat(balanco): nome acessível nos botões da contagem (CR-009)"
git push -u origin feature/CR-009-acessibilidade
```

### 4. Abrir o pull request no GitHub

1. Abra o repositório; o GitHub mostra a faixa amarela **"Compare & pull request"**. Clique nela.
2. **base:** `dev` ← **compare:** `feature/CR-009-acessibilidade`.
3. Título: `[CR-009] Acessibilidade nos botões da contagem e no login`.
4. O corpo já vem com o modelo `.github/pull_request_template.md`; preencha.
5. Em **Reviewers**, escolha outro integrante. Em **Assignees**, você mesmo.
6. Clique em **Create pull request** e espere a verificação **Validação** ficar verde.

### 5. Revisar (outro integrante)

Aba **Files changed** → ler as mudanças → **Review changes** → *Comment*, *Request changes* ou **Approve**. Comentários nas linhas são bem-vindos: o professor avalia a revisão.

### 6. Fazer o merge

Com a CI verde e a aprovação, clicar em **Merge pull request** (preferir **Create a merge commit**, para manter o histórico da branch) e depois **Delete branch**.

### 7. Promover

- PR `dev → homologacao`, título `Promoção: CR-008 e CR-009 para homologação`.
- PR `homologacao → main`, título `Release v1.0.0`, com o checklist de auditoria ([`04-auditoria-e-regressao.md`](04-auditoria-e-regressao.md)) colado no corpo.
- Depois do merge em `main`, criar a tag `v1.0.0` (seção 3.5 de [`03-itens-de-configuracao-e-controle-de-versao.md`](03-itens-de-configuracao-e-controle-de-versao.md)).

## 5.3 Plano de PRs da entrega final

| PR | Branch → base | Conteúdo | Autor | Revisor |
|---|---|---|---|---|
| 1 | `docs/pi-ihc` → `dev` | `documentacao/pi/ihc/` (análise contextual, tarefas, protótipos, heurísticas, acessibilidade) | **Lucas** | Ítalo |
| 2 | `docs/pi-mcs` → `dev` | `documentacao/pi/mcs/`, `documentacao/pi/testes/`, `documentacao/pi/README.md`, `.github/pull_request_template.md` | **Ítalo** | Lucas |
| 3 | `test/CR-008-teste-fim-a-fim` → `dev` | `frontend/e2e/fluxo-completo.spec.ts`, `frontend/playwright.e2e.config.ts` | **Pedro** | Lucas |
| 4 | `feature/CR-009-acessibilidade` → `dev` | Patch `CR-009-acessibilidade.patch` | Lucas ou Ítalo | Pedro |
| 5 | `dev` → `homologacao` | Promoção dos PRs 1 a 4 | Pedro | Lucas |
| 6 | `homologacao` → `main` | Release `v1.0.0` com auditoria e regressão | Lucas | Pedro |

Ao final, o GitHub mostrará **6 pull requests fechados**, cada um com revisão, CI e o número da CR, e commits dos três integrantes.

## 5.4 Como aplicar o patch da CR-009

```bash
git checkout dev && git pull origin dev
git checkout -b feature/CR-009-acessibilidade
git apply --check caminho/para/CR-009-acessibilidade.patch   # só confere
git apply caminho/para/CR-009-acessibilidade.patch
cd frontend && npm ci && npx playwright test                 # 184 testes devem passar
cd .. && git add -A
git commit -m "feat(a11y): nome acessível na contagem e região principal no login (CR-009)"
git push -u origin feature/CR-009-acessibilidade
```

## 5.5 Correção emergencial (hotfix)

1. `git checkout main && git pull && git checkout -b hotfix/CR-0xx-descricao`
2. Corrigir, testar e abrir PR para `main` (aprovação de 1 membro do CCB).
3. Depois do merge, abrir PR `main → dev` para não perder a correção.
4. Registrar a CR com urgência **emergencial** e levar ao CCB em até 48 h.
