# 2. Registro, classificação, análise de impacto e aprovação das solicitações de mudança (CR)

> Requisito de MCS: **no mínimo 5 registros de Change Request**, com **avaliação de impacto** e **fluxo de aprovação do CCB**.
> Processo, papéis e escalas: [`01-processo-de-gestao-de-mudancas-e-ccb.md`](01-processo-de-gestao-de-mudancas-e-ccb.md).
> CCB: Lucas Mendes Lima (presidente), Ítalo Schimitel (PO), Pedro Henrique Silva Feitosa (gerente de configuração).

## 2.1 Quadro-resumo

| CR | Título | Tipo | Prioridade | Impacto | Decisão | Situação | Evidência |
|---|---|---|---|---|---|---|---|
| CR-001 | Autenticação por sessão no servidor em vez de JWT | Adaptativa (segurança) | Alta | **Alto** | Aprovada | Concluída (retroativa) | `a42805a` |
| CR-002 | Login por e-mail e senha em vez de PIN | Perfectiva | Alta | Médio | Aprovada | Concluída (retroativa) | `a42805a`, `2045577`, doc. oficial item 8.5 |
| CR-003 | Migração do banco de dados do Neon para o Supabase | Adaptativa | Alta | **Alto** | Aprovada | Concluída (retroativa) | `bbd48f5` |
| CR-004 | Mudança do servidor de Oregon para Virgínia | Adaptativa (desempenho) | Alta | **Alto** | Aprovada | Concluída (retroativa) | `5ac7435` |
| CR-005 | Bebidas e materiais de limpeza controlados por unidade | Corretiva | Alta | **Alto** | Aprovada | Concluída (retroativa) | `077fc84`, `38659d7` |
| CR-006 | Login e cadastro com conta Google | Evolutiva | Média | Médio | Aprovada | Concluída (retroativa) | `a63efdb` |
| CR-007 | Remover o botão "Planilha" da tela Estoque | Perfectiva | Baixa | Baixo | Aprovada (simplificada) | Concluída (retroativa) | `db057a5` |
| CR-008 | Teste de sistema fim a fim com servidor e banco reais | Preventiva | Alta | Médio | **Aprovada** | Concluída (PR #3) | `132f000`, `CR-008-RESULTADO-LOCAL.md` |
| CR-009 | Acessibilidade: nome dos botões da contagem e região principal no login | Perfectiva | Média | Baixo | **Aprovada** | Concluída (PR #4) | `31a412c`, `9066666` |

> **Retroativa** = mudança decidida e implementada antes da formalização do processo; o registro foi reconstruído a partir do commit, da documentação e da data (ver item 1.7 do processo). Cada membro do CCB deve marcar a confirmação no fim de cada formulário.

---

## CR-001: Autenticação por sessão no servidor em vez de JWT

| Campo | Registro |
|---|---|
| **Data da solicitação** | 11/09/2026 |
| **Solicitante** | Pedro Henrique Silva Feitosa (autor da mudança) |
| **Tipo / Prioridade / Impacto / Urgência** | Adaptativa (segurança) / Alta / **Alto** / Normal |
| **Situação atual (antes)** | A ERS previa autenticação por *JSON Web Token* (JWT) guardado no navegador |
| **Mudança proposta** | Sessão no servidor com *cookie* `HttpOnly`, `Secure` e `SameSite`, mais *token* contra falsificação de requisição (CSRF) |
| **Justificativa** | Permite **revogar o acesso na hora** (demissão, perda do tablet); a credencial fica fora do alcance do JavaScript (protege contra XSS); é a defesa indicada pela OWASP |
| **ICs afetados** | IC-02 Back-end (módulo `auth`, configuração do Spring Security) · IC-03 Front-end (`lib/api.ts`, `store/auth.tsx`) · IC-07 ERS (requisito de segurança) |
| **Análise de impacto** | **Escopo:** muda um requisito não funcional. **Prazo:** +2 dias no módulo de acesso. **Custo:** zero (recurso nativo do Spring). **Risco:** sessão fica na memória de uma instância do servidor (limita escalar horizontalmente), aceito para o porte do projeto. **Qualidade:** aumenta a segurança |
| **Alternativas avaliadas** | Manter JWT com *refresh token* (mais complexo e sem revogação imediata) |
| **Decisão do CCB** | **Aprovada** em 11/09/2026 (registro retroativo) |
| **Implementação** | Commit `a42805a` – `feat(usuarios): autenticação por sessão, perfis e auditoria`; ajuste `7581ce9` (CSRF × 403) |
| **Verificação** | `SecurityIntegrationTest`, `LoginAttemptIntegrationTest`; revisão de segurança em `documentacao/REVISAO_SEGURANCA_2026_10_18.md` |
| **Confirmação do CCB** | ☑ Lucas ☑ Ítalo ☑ Pedro *(confirmado em 03/12/2026)* |

## CR-002: Login por e-mail e senha em vez de PIN

| Campo | Registro |
|---|---|
| **Data da solicitação** | 11/09/2026 |
| **Solicitante** | Equipe (revisão dos wireframes) |
| **Tipo / Prioridade / Impacto / Urgência** | Perfectiva / Alta / Médio / Normal |
| **Situação atual (antes)** | O wireframe de login previa um PIN numérico de 6 dígitos |
| **Mudança proposta** | Autenticação por e-mail e senha, com mínimo de 8 caracteres no cadastro e limite padrão de 5 tentativas em 15 minutos por par e-mail e origem |
| **Justificativa** | Um PIN de 6 dígitos tem só 1 milhão de combinações; não identifica cada pessoa de forma única, o que prejudica a **rastreabilidade das movimentações** (RNF08) |
| **ICs afetados** | IC-03 Front-end (tela de login) · IC-02 Back-end (`usuarios`, `auth`) · IC-08 Protótipos (wireframe 1) · IC-07 ERS |
| **Análise de impacto** | **Escopo:** muda a interface e o fluxo de acesso. **Prazo:** sem atraso (o módulo ainda não estava pronto). **Risco:** digitar e-mail no tablet é mais lento que o PIN; mitigado pela sessão persistente e pelo login com Google (CR-006). **Usabilidade:** perda pequena de rapidez, ganho de segurança |
| **Decisão do CCB** | **Aprovada** em 11/09/2026 (registro retroativo) |
| **Implementação** | Commit `a42805a` (API de login) e `2045577` (tela de login); documento oficial do projeto, item 8.5 (Evolução do wireframe para o mockup) |
| **Verificação** | `LoginAttemptIntegrationTest`; testes de interface de login |
| **Confirmação do CCB** | ☑ Lucas ☑ Ítalo ☑ Pedro *(confirmado em 03/12/2026)* |

## CR-003: Migração do banco de dados do Neon para o Supabase

| Campo | Registro |
|---|---|
| **Data da solicitação** | 18/10/2026 |
| **Solicitante** | Pedro Henrique Silva Feitosa (autor da mudança) |
| **Tipo / Prioridade / Impacto / Urgência** | Adaptativa / Alta / **Alto** / **Emergencial** |
| **Situação atual (antes)** | PostgreSQL gerenciado no Neon, plano gratuito |
| **Mudança proposta** | PostgreSQL gerenciado no Supabase (`us-east-1`), banco novo e vazio com acesso inicial da plataforma |
| **Justificativa** | A cota gratuita de processamento do Neon se esgotou; no plano gratuito isso **suspende as conexões** até a renovação, deixando o sistema fora do ar |
| **ICs afetados** | IC-05 Banco de dados · IC-06 Infraestrutura (`.env.example`, variáveis no Render) · IC-09 Scripts (`provision-supabase.sql`, `bootstrap-plataforma-sql-editor.sql`) · IC-10 Documentação de implantação |
| **Análise de impacto** | **Escopo:** sem mudança funcional. **Prazo:** 1 dia. **Custo:** zero (plano gratuito). **Risco:** perda de dados na troca; mitigado com banco novo preparado por *script* versionado e migrações Flyway. **Segurança:** conexão cifrada, acesso só pelo servidor |
| **Decisão do CCB** | **Aprovada** em 18/10/2026 (registro retroativo, urgência emergencial) |
| **Implementação** | Commit `bbd48f5` – `chore(supabase): prepara banco vazio e acesso inicial da plataforma`; `documentacao/DEPLOY_SUPABASE.md`, `documentacao/NEON_E_CONSUMO.md` |
| **Verificação** | `SupabasePreparacaoIntegrationTest`; homologação de 21/10/2026 |
| **Confirmação do CCB** | ☑ Lucas ☑ Ítalo ☑ Pedro *(confirmado em 03/12/2026)* |

## CR-004: Mudança do servidor de Oregon para Virgínia

| Campo | Registro |
|---|---|
| **Data da solicitação** | 18/10/2026 |
| **Solicitante** | Pedro Henrique Silva Feitosa (autor da mudança) |
| **Tipo / Prioridade / Impacto / Urgência** | Adaptativa (desempenho) / Alta / **Alto** (ambiente de produção) / Normal |
| **Situação atual (antes)** | Servidor no Render em Oregon (costa oeste dos EUA) e banco em Virgínia (costa leste) |
| **Mudança proposta** | Novo serviço no Render em Virgínia, na mesma região do banco |
| **Justificativa** | Cada consulta ao banco atravessava o continente: **0,19 a 0,37 s** a mais por consulta, acumulando em telas com várias consultas |
| **ICs afetados** | IC-06 Infraestrutura (`render.yaml`, `frontend/vercel.json`, `keepalive/`) · IC-10 Documentação |
| **Análise de impacto** | **Escopo:** nenhum no código de negócio. **Prazo:** algumas horas. **Custo:** zero. **Risco:** nova URL do servidor, que exigiu atualizar o redirecionamento da Vercel e o keepalive. **Desempenho:** acréscimo caiu para **0 a 0,12 s** |
| **Decisão do CCB** | **Aprovada** em 18/10/2026 (registro retroativo) |
| **Implementação** | Commit `5ac7435` – `infra: migra backend para região Virgínia`; `documentacao/MIGRACAO_REGIAO_VIRGINIA.md` |
| **Verificação** | Medição de latência em homologação (`documentacao/evidencias/homologacao-2026-10-21-*.json`) |
| **Confirmação do CCB** | ☑ Lucas ☑ Ítalo ☑ Pedro *(confirmado em 03/12/2026)* |

## CR-005: Bebidas e materiais de limpeza controlados por unidade

| Campo | Registro |
|---|---|
| **Data da solicitação** | 02/11/2026 |
| **Solicitante** | Ítalo Schimitel e Lucas Mendes Lima |
| **Tipo / Prioridade / Impacto / Urgência** | Corretiva / Alta / **Alto** (altera dados históricos) / Normal |
| **Situação atual (antes)** | Bebidas cadastradas em litros/mililitros e limpeza em gramas: 30 garrafas de 500 ml viravam 15 L e o consumo baixava frações |
| **Mudança proposta** | Bebidas e materiais de limpeza em **UN**; o volume ou peso fica só no nome. Converter o histórico quando houver evidência segura |
| **Justificativa** | A cozinha conta garrafas e frascos, não litros; o saldo em litros gerava erro de contagem no balanço |
| **ICs afetados** | IC-02 Back-end (catálogo, notas fiscais) · IC-05 Banco (migrações `V14__bebidas_por_unidade`, `V17__limpeza_por_unidade`) · IC-03 Front-end (catálogo, consumo) |
| **Análise de impacto** | **Escopo:** regra de cadastro e importação de notas. **Prazo:** 1 dia. **Risco:** **alto**, porque a migração altera lotes, movimentações e custos; mitigado convertendo só com fator consistente, preservando o custo total e registrando no log o que não pôde ser convertido. Entrega restrita a `dev` e `homologacao` antes da produção |
| **Decisão do CCB** | **Aprovada** em 02/11/2026 (registro retroativo) |
| **Implementação** | Commits `077fc84` e `38659d7` |
| **Verificação** | Testes de integração de estoque e notas; auditoria somente leitura `scripts/AuditarEmbalagens.java` |
| **Confirmação do CCB** | ☑ Lucas ☑ Ítalo ☑ Pedro *(confirmado em 03/12/2026)* |

## CR-006: Login e cadastro com conta Google

| Campo | Registro |
|---|---|
| **Data da solicitação** | 25/10/2026 |
| **Solicitante** | Ítalo Schimitel e Lucas Mendes Lima |
| **Tipo / Prioridade / Impacto / Urgência** | Evolutiva / Média / Médio / Normal |
| **Mudança proposta** | Botão "Entrar com Google" no login e no cadastro, vinculando a conta Google ao usuário |
| **Justificativa** | Reduz a digitação no tablet (efeito colateral da CR-002) e o esquecimento de senha |
| **ICs afetados** | IC-02 Back-end (novo módulo `loginGoogle`, `auth`, `registro`) · IC-05 Banco (`V13__login_google`) · IC-03 Front-end · IC-06 Variáveis de ambiente · IC-10 `apis/google/login.md` |
| **Análise de impacto** | **Escopo:** nova forma de acesso, sem remover a atual. **Prazo:** 1 dia. **Risco:** dependência de serviço externo; o login por e-mail continua disponível. **Privacidade:** coleta só nome e e-mail (LGPD) |
| **Decisão do CCB** | **Aprovada** em 25/10/2026 (registro retroativo) |
| **Implementação** | Commit `a63efdb` – `feat(auth): adiciona login e cadastro com Google` |
| **Verificação** | `GoogleOAuthIntegrationTest`, `GoogleLoginIntegrationTest`, `login-google.spec.ts` |
| **Confirmação do CCB** | ☑ Lucas ☑ Ítalo ☑ Pedro *(confirmado em 03/12/2026)* |

## CR-007: Remover o botão "Planilha" da tela Estoque

| Campo | Registro |
|---|---|
| **Data da solicitação** | 27/11/2026 |
| **Solicitante** | Usuário do sistema (registrado no histórico como "conforme solicitação") |
| **Tipo / Prioridade / Impacto / Urgência** | Perfectiva / Baixa / **Baixo** / Normal |
| **Mudança proposta** | Tirar o botão "Planilha" da tela Estoque; a exportação completa fica centralizada em Relatórios |
| **Justificativa** | Duas formas de exportar a mesma coisa confundiam (heurística H4, consistência) |
| **ICs afetados** | IC-03 Front-end (`pages/Estoque.tsx`) · IC-04 Testes (`melhorias-estoque-impressao.spec.ts`) · IC-10 Histórico de mudanças |
| **Análise de impacto** | 4 linhas removidas; serviço e endpoint de exportação preservados; sem mudança de banco |
| **Decisão** | **Aprovada por fluxo simplificado** (impacto baixo: PO + gerente do projeto) em 27/11/2026 (registro retroativo) |
| **Implementação** | Commit `db057a5` – `fix(estoque): remove botão de planilha da tela` |
| **Verificação** | Suíte completa de 27/11/2026: 244 testes do servidor (241 aprovados, 3 ignorados) e testes de interface |
| **Confirmação** | ☑ Lucas ☑ Ítalo *(confirmado em 03/12/2026)* |

---

## CR-008: Teste de sistema fim a fim com servidor e banco reais

| Campo | Registro |
|---|---|
| **Data da solicitação** | 30/11/2026 |
| **Solicitante** | Professor (requisito de testes do PI) / Lucas Mendes Lima |
| **Tipo / Prioridade / Impacto / Urgência** | Preventiva / Alta / Médio / Normal |
| **Situação atual (antes)** | Os testes de interface usam API simulada; nenhum teste percorre o sistema inteiro com servidor e banco reais |
| **Mudança proposta** | Novo teste Playwright `frontend/e2e/fluxo-completo.spec.ts` + configuração `frontend/playwright.e2e.config.ts`: cadastro → login → produto → entrada → consumo → desperdício → balanço → CMV, conferindo o CMV final (R$ 17,50) |
| **Justificativa** | Atender ao requisito de teste de sistema e detectar falhas de integração entre front, servidor e banco que os testes simulados não pegam |
| **ICs afetados** | IC-04 Testes (novo arquivo e nova configuração) · IC-11 Plano de testes |
| **Análise de impacto** | **Escopo:** só adiciona testes, não muda código de produção. **Prazo:** 1 dia. **Custo:** zero. **Risco:** teste frágil se a interface mudar; mitigado usando rótulos acessíveis. Não roda na CI (exige servidor e banco), roda antes de cada promoção para `main` |
| **Decisão do CCB** | ☑ Aprovada (unanimidade: Lucas, Ítalo e Pedro) · Data: 03/12/2026 · Ata: [`ata-ccb-2026-12.md`](ata-ccb-2026-12.md) |
| **Implementação** | Branch `test/CR-008-teste-fim-a-fim` → PR #3 integrado em `dev` (commit `132f000`) |
| **Verificação** | Execução local em 03/12/2026 com `1 passed` em 9,8 s (saldo 6,5 kg e CMV R$ 17,50 — [`CR-008-RESULTADO-LOCAL.md`](../testes/CR-008-RESULTADO-LOCAL.md)) e validação em homologação ([`CR-008-RESULTADO-HOMOLOGACAO.md`](../testes/CR-008-RESULTADO-HOMOLOGACAO.md)) |

## CR-009: Acessibilidade nos botões da contagem e no login

| Campo | Registro |
|---|---|
| **Data da solicitação** | 30/11/2026 |
| **Solicitante** | Equipe, a partir da avaliação heurística (problemas P1 e P2) |
| **Tipo / Prioridade / Impacto / Urgência** | Perfectiva / Média / **Baixo** / Normal |
| **Situação atual (antes)** | Na contagem do balanço, todos os botões de confirmação se chamam "OK"; login e cadastro não têm região principal (`<main>`) |
| **Mudança proposta** | Nome acessível "Confirmar item &lt;produto&gt;" em cada botão da contagem; `<main>` no painel de login e cadastro; tradução da nova frase em inglês e espanhol |
| **Justificativa** | WCAG 2.2: critérios 4.1.2 (nome, função, valor) e 2.4.1 (saltar blocos); heurísticas H4 e H6 |
| **ICs afetados** | IC-03 Front-end: `components/balanco/ItensContagem.tsx`, `pages/Login.tsx`, `pages/Registro.tsx`, `lib/traducoes.ts`; IC-04 Testes: `tests/sincronizacao.spec.ts` |
| **Análise de impacto** | 5 arquivos, +13/−8 linhas. Visual inalterado. Sem banco e sem servidor. Risco: testes que procuravam o botão pelo nome "OK" (4 linhas em `sincronizacao.spec.ts`, atualizadas) |
| **Decisão** | ☑ Aprovada (unanimidade no CCB: Lucas, Ítalo e Pedro) · Data: 03/12/2026 · Ata: [`ata-ccb-2026-12.md`](ata-ccb-2026-12.md) |
| **Implementação** | Branch `feature/CR-009-acessibilidade` → PR #4 integrado em `dev` (commits `31a412c` / `9066666`) |
| **Verificação** | 184 testes de interface aprovados em 30/11/2026; CI verde em `dev`, `homologacao` e `main` (`v1.0.0`) |
