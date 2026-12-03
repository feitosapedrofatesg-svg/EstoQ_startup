# Melhorias de 02/12/2026

Atualização de 03/12/2026: Movimentações recebeu menus de coluna; ver o registro no histórico e no documento de Catálogo e perfis.

Esta candidata reúne os ajustes solicitados para uso do espaço no desktop, menu lateral, entrada de estoque, movimentações, etiquetas da nota fiscal e tabelas de Estoque/Catálogo. O destino solicitado é a homologação, pelo fluxo `dev → homologacao`; a publicação em `main` não faz parte desta entrega.

## Comportamentos entregues

- Conteúdo sem o antigo limite de largura no desktop e aba lateral com chevron para recolher/expandir a navegação; preferência local preservada.
- Alinhamento de unidade e quantidade na entrada e dos controles de usuário, período e atualização em Movimentações.
- Preparação de todas as etiquetas logo após confirmar a nota, seleção de quantidades por item e impressão conjunta; a nota confirmada permite reabrir a preparação.
- Menus nos títulos de Estoque e Catálogo para ordenar e filtrar por categorias cadastradas, unidade, saldo e situação. Aplicação no banco antes da paginação e total filtrado consistente.
- Conta adicional ADMIN exclusiva do perfil de desenvolvimento; contas existentes preservadas. As credenciais locais estão no README e não devem ser habilitadas no ambiente hospedado.

Contratos detalhados: [API](API_ENDPOINTS.md). Instruções de uso: [notas fiscais](IMPORTACAO_NOTAS_FISCAIS.md), [catálogo](FRONTEND_CATALOGO_E_PERFIS.md) e [responsividade](RESPONSIVIDADE.md).

## Banco e operação

Não há nova migração de schema nesta entrega. As etiquetas usam os vínculos existentes entre item da nota, movimentação e lote, respeitando o restaurante da sessão. Consultas, prévias e reimpressões não alteram o saldo.

O erro de registro duplicado observado no desenvolvimento foi associado a sequências locais atrasadas após carga de dados. O script manual [realinhar_sequencias.sql](../scripts/realinhar_sequencias.sql) inspeciona identidades/sequências do schema `estoq_v2` e apenas avança contadores defasados; não modifica linhas nem retrocede contadores. Usa bloqueio de escrita com timeout curto e deve ser executado por responsável pelo banco após confirmar esse diagnóstico e conferir o ambiente. Não é uma migração nem uma rotina automática de inicialização. Sua inclusão no repositório não autoriza execução no banco remoto e a entrega não depende de executá-lo em homologação.

## Validação e limites

A cobertura inclui navegação desktop/celular, acessibilidade e filtros dos menus, ordenação entre páginas, combinações de categoria/unidade/saldo/situação, produtos inativos, isolamento entre restaurantes, quantidade revisada da nota e lotes exatos das etiquetas. Os testes de impressão usam documentos fictícios e a prévia do navegador.

Também foram feitas verificações locais com PostgreSQL: ordenação global de 74 produtos, filtros e situações; preparação de uma nota com 60 itens e prévia de 272 etiquetas; alinhamento de Movimentações com zoom de 100% e 125%. Os dados e arquivos fiscais locais não são versionados.

Não houve teste em impressora física. Antes do uso operacional, conferir papel, margens, escala e legibilidade no equipamento escolhido. Limites da impressão: 500 etiquetas por item e 2.000 por trabalho.

## Dependências verificadas na publicação

A primeira CI de `dev` bloqueou a versão por avisos de segurança recém-publicados do React Router 7.18.4. O roteador e o lockfile foram atualizados para 7.18.7 (mesma série principal), com auditoria npm sem vulnerabilidades após a atualização. Referências: [GHSA-2rq8-3rm6-2w8f](https://github.com/advisories/GHSA-2rq8-3rm6-2w8f) e [GHSA-qhgm-jj2j-75wj](https://github.com/advisories/GHSA-qhgm-jj2j-75wj).

## Conferência da publicação

1. Executar build, testes de infraestrutura e interface, testes de backend e proteções dos scripts.
2. Enviar o commit para `dev` e aguardar os checks do [GitHub Actions](https://github.com/feitosapedrofatesg-svg/EstoQ_startup/actions?query=branch%3Adev).
3. Promover o mesmo commit por fast-forward para `homologacao` e aguardar seus checks e os deploys.
4. Conferir o SHA em `/api/saude/vivo`, a prontidão em `/api/saude/pronto` e o frontend [estoq-homologacao.vercel.app](https://estoq-homologacao.vercel.app).
5. Validar os fluxos afetados em homologação e registrar o SHA efetivamente publicado. Os resultados de CI e os deploys associados ao commit são as evidências remotas; este roteiro não declara aprovação de checks ainda em execução.

A homologação usa backend e banco próprios. A conta ADMIN de desenvolvimento não substitui as credenciais de teste do ambiente. O procedimento completo de promoção está em [HOMOLOGACAO.md](HOMOLOGACAO.md).
