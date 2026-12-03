# 6. Qualidade de código, modularização e documentação técnica

> Requisito de MCS: **Qualidade de Código, Modularização e Documentação Técnica**

## 6.1 Arquitetura e modularização

O servidor é um **monólito modular em camadas** (Java 21, Spring Boot). Há um **núcleo genérico** reutilizável e **módulos de negócio autocontidos**. Regra de dependência: o núcleo nunca importa um módulo de negócio (verificado: 0 imports de `com.estoq.business` dentro de `com.estoq.core`).

```mermaid
flowchart TB
  subgraph FE["Front-end (React + TypeScript) – frontend/src"]
    P[pages/ – uma tela por arquivo] --> C[components/ – UI reutilizável]
    P --> L[lib/ – api, cache, sincronização, i18n]
    P --> S[store/ – sessão, preferências, avisos]
  end
  subgraph BE["Servidor (Spring Boot) – backend/src/main/java/com/estoq"]
    subgraph CORE["core/ – núcleo genérico"]
      CC[controllers] --> CS[services] --> CR[repositories]
      CD[domains] --- CDT[dtos] --- CV[validations] --- CE[exceptions]
    end
    subgraph BUS["business/ – 27 módulos"]
      B1[produtos] --- B2[lotes] --- B3[consumos] --- B4[desperdicios]
      B5[balancos] --- B6[ajustes] --- B7[relatorios] --- B8[notasFiscais]
      B9[auth] --- B10[usuarios] --- B11[restaurantes] --- B12[...]
    end
    BUS --> CORE
  end
  FE -- HTTPS /api (sessão + CSRF) --> BE
  BE -- JPA/Flyway --> DB[(PostgreSQL)]
```

Cada módulo de negócio segue o mesmo padrão de arquivos, o que facilita encontrar e manter o código. Exemplo do módulo `produtos`:

| Camada | Arquivo | Responsabilidade |
|---|---|---|
| Controlador (API REST) | `ProdutoController.java`, `EstoqueController.java` | Recebe a requisição HTTP e devolve DTO |
| Serviço | `ProdutoService.java`, `EstoqueService.java` | Regras de negócio e transações |
| Repositório | `IProdutoRepository.java` | Acesso ao banco (Spring Data JPA) |
| Modelo | `ProdutoModel.java` | Entidade persistida (com `@Version` e restaurante) |
| DTO / Adapter | `ProdutoDTO.java`, `ProdutoAdapter.java` | Contrato da API, separado da entidade |
| Validação | `ProdutoValidation.java`, `IProdutoValidation.java` | Regras de entrada (interface + implementação) |

**Números:** 269 classes Java no servidor, 27 módulos de negócio, 77 arquivos TypeScript no front, migrações de banco versionadas até a V21.

## 6.2 Práticas de qualidade aplicadas

| Prática | Como aparece no projeto |
|---|---|
| Separação de responsabilidades | Controlador sem regra de negócio; DTO separado da entidade; validação em classe própria |
| Interfaces e baixo acoplamento | Repositórios e validações expostos por interface (`IProdutoRepository`, `IProdutoValidation`) |
| Tratamento global de erros | Exceções de domínio convertidas em respostas HTTP padronizadas (`core/exceptions`) |
| Precisão numérica | Valores e quantidades em `BigDecimal` (sem erro de arredondamento no CMV) |
| Concorrência segura | Bloqueio otimista (`@Version`, HTTP 409) e bloqueio pessimista no balanço |
| Isolamento entre restaurantes | Coluna discriminadora preenchida pela sessão, nunca pelo cliente |
| Tipagem no front | TypeScript estrito; tipos da API em `lib/types.ts` |
| Padrão de commits | Conventional Commits (seção 3.4) |
| Testes automatizados | 244 testes no servidor (cobertura de 88,6% das instruções), 184 de interface, 1 de sistema |
| Verificação contínua | CI compila, testa e checa vulnerabilidades (`npm audit`, OSV) a cada *push* e PR |

## 6.3 Documentação técnica disponível

| Documento | Conteúdo |
|---|---|
| `README.md` | Visão geral, como rodar localmente, variáveis de ambiente, endereços |
| `documentacao/API_ENDPOINTS.md` + Swagger (`/swagger-ui.html` no perfil dev) | Contrato de todos os endpoints da API |
| `documentacao/CONSTITUICAO.md`, `CONTRATO_DESENVOLVIMENTO.md` | Regras de negócio, escopo e decisões fechadas |
| `documentacao/COMMITS_E_FLUXO_DE_TRABALHO.md` | Padrão de commits e fluxo de branches |
| `documentacao/HISTORICO_DE_MUDANCAS.md` | Registro datado de todas as mudanças |
| `documentacao/DEPLOY_*.md`, `HOMOLOGACAO*.md`, `MIGRACAO_REGIAO_VIRGINIA.md` | Implantação, homologação e infraestrutura |
| `documentacao/BACKUP_E_RESTAURACAO.md` | Procedimento de backup e restauração |
| `documentacao/REVISAO_SEGURANCA_2026_10_18.md`, `INCIDENTE_*.md` | Auditoria de segurança e relatório de incidente |
| `documentacao/RESPONSIVIDADE.md`, `TEMA_NUTRIGO.md` | Decisões de interface, contraste e responsividade |
| `documentacao/pi/` | Artefatos de IHC, MCS e testes do Projeto Integrador |

## 6.4 Pontos de melhoria identificados

| Ponto | Proposta |
|---|---|
| Não há analisador estático configurado (ex.: ESLint no front, Checkstyle/SpotBugs no servidor) | Abrir CR para incluir ESLint e Checkstyle na CI |
| A classe `patterns/RegistradorConsumoSingleton.java` concentra estado em memória | Avaliar substituir por um *bean* do Spring (que já é único por padrão) |
| Cobertura de ramos (68,7%) abaixo da de instruções (88,6%) | Priorizar testes de caminhos de erro nos módulos com menor cobertura |
