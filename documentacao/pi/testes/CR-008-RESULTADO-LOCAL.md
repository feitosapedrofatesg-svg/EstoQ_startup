# CR-008 · Resultado do teste de sistema local

Em 03/12/2026, o teste do professor rodou sobre a aplicação do commit `d2145ec`, com Chromium, Spring Boot no perfil `dev`, PostgreSQL 16 descartável e as migrações Flyway até a V21. O frontend foi compilado e servido com proxy para o backend local. O Maven iniciou em modo offline após reaproveitar as dependências do cache.

Resultado do Playwright: **1 passed** em 9,8 s, com oito etapas concluídas. Nenhuma resposta da API foi simulada.

| Etapa | Evidência |
|---|---|
| Cadastro e login | Restaurante fictício cadastrado e Visão geral aberta pela nova conta |
| Catálogo | Produto Arroz criado em Grãos com unidade KG |
| Entrada | Lote de 10 kg por R$ 50,00 e opção de imprimir etiqueta |
| Consumo | Baixa de 2 kg após a conferência |
| Desperdício | Saldo de 8 kg antes do descarte de 1 kg por deterioração |
| Balanço | Contagem de 6,5 kg, diferença de −0,5 kg e ajuste gerado |
| Estoque e CMV do dia | Saldo de **6,5 kg**, compras de **R$ 50,00** e CMV de **R$ 17,50** |

Foram ajustados os seletores da categoria, do motivo do descarte, da célula de saldo e do título e das linhas de CMV. O teste passou a esperar pelos elementos e pelas respostas de cada etapa. Os valores esperados do teste do professor foram preservados.

Com o banco local e o Spring Boot na porta 8083, execute na pasta `frontend`:

```bash
npx playwright test -c playwright.e2e.config.ts
```

O Playwright gera o relatório HTML em `frontend/playwright-report-e2e/`. A execução de 03/12 foi arquivada na pasta de evidências da entrega, com captura da tela final e trace. O resumo da execução online está em [CR-008 em homologação](CR-008-RESULTADO-HOMOLOGACAO.md).
