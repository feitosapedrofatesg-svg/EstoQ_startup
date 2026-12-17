import type { Perfil } from "../lib/types";

/** Categorias da central de ajuda. A ordem é a mesma exibida na tela. */
export type IdCategoria = "comecando" | "estoque" | "operacao" | "analise" | "acesso";

export const CATEGORIAS: { id: IdCategoria; rotulo: string; descricao: string }[] = [
  { id: "comecando", rotulo: "Começando", descricao: "O caminho geral e os primeiros passos." },
  { id: "estoque", rotulo: "Estoque", descricao: "Catálogo, saldos, lotes e entradas." },
  { id: "operacao", rotulo: "Operação", descricao: "O que a cozinha registra todos os dias." },
  { id: "analise", rotulo: "Análise", descricao: "Relatórios, faturamento, CMV e decisão." },
  { id: "acesso", rotulo: "Acesso", descricao: "Perfis, usuários e problemas de entrada." },
];

export interface PassoAjuda {
  titulo: string;
  /** Tela, menu e caminho onde a ação acontece. */
  onde: string;
  texto: string;
}

export interface ErroComum {
  pergunta: string;
  resposta: string;
}

export interface ArtigoAjuda {
  slug: string;
  categoria: IdCategoria;
  titulo: string;
  resumo: string;
  /** Perfis que enxergam o artigo. Sem a lista, todos enxergam. */
  perfis?: Perfil[];
  imagem?: { src: string; alt: string; legenda?: string };
  palavrasChave: string[];
  passos: PassoAjuda[];
  dica?: string;
  erros?: ErroComum[];
  relacionados?: string[];
  acao?: { rotulo: string; para: string };
}

export const ARTIGOS: ArtigoAjuda[] = [
  {
    slug: "como-funciona",
    categoria: "comecando",
    titulo: "Como o EstoQ funciona",
    resumo: "Do recebimento ao CMV: acompanhe o caminho de cada item dentro da cozinha.",
    imagem: {
      src: "/ajuda/visao-geral.jpg",
      alt: "Visão geral do EstoQ com produtos ativos, estoque baixo, vencimentos, CMV e alertas.",
      legenda: "A Visão geral reúne o que precisa de atenção hoje.",
    },
    palavrasChave: ["fluxo", "visão geral", "cmv", "estoque", "consumo", "desperdício", "balanço"],
    passos: [
      {
        titulo: "A mercadoria chega",
        onde: "Menu lateral → Entradas ou Importar nota fiscal; o ADMIN também encontra as duas ações em Movimentações.",
        texto: "Clique em Registrar entrada, preencha produto, quantidade, lote, validade e valor e confirme. Para compras com nota, abra Importar nota fiscal, envie o arquivo ou as fotos, clique em Ler nota fiscal, confira os itens e clique em Confirmar entrada no estoque. O saldo só sobe depois da confirmação.",
      },
      {
        titulo: "O estoque é organizado",
        onde: "Menu lateral → Catálogo (abas Produtos e Categorias); saldos em Estoque.",
        texto: "O ADMIN cadastra e edita itens em Catálogo → Produtos → Novo produto, com categoria, unidade e parâmetros de estoque; as categorias ficam em Catálogo → Categorias → Nova categoria. A equipe acompanha o saldo de cada item em Estoque, usando a busca e os filtros.",
      },
      {
        titulo: "A cozinha consome",
        onde: "Menu lateral → Consumo (cards Novo consumo e Embalagens abertas).",
        texto: "Em Novo consumo, busque o produto, informe a quantidade, escolha o lote em Lote e observação se precisar, clique em Registrar consumo de X itens e confirme em Conferir itens do consumo. Para embalagens abertas, use Abrir embalagem no topo ou Consumir no card Embalagens abertas.",
      },
      {
        titulo: "A perda é separada",
        onde: "Menu lateral → Desperdício (cards Registrar outra perda e Itens para excluir do estoque).",
        texto: "Em Registrar outra perda, escolha o produto, a quantidade e o motivo e clique em Registrar desperdício. O ADMIN também pode usar Itens para excluir do estoque, filtrar Lotes vencidos ou Todos os lotes com saldo e clicar em Excluir do estoque. O lançamento fica em Histórico geral de desperdício.",
      },
      {
        titulo: "O físico é conferido",
        onde: "Menu lateral → Balanço físico.",
        texto: "Clique em Novo balanço, escolha a abrangência (Geral ou Parcial), clique em Criar balanço e depois em Iniciar contagem. Preencha a Contagem física de cada item, clique em OK e, ao final, o ADMIN clica em Confirmar balanço e em Gerar ajustes de estoque.",
      },
      {
        titulo: "O período é fechado",
        onde: "Menu lateral → Relatórios e CMV; o faturamento também aparece na Visão geral.",
        texto: "Em Relatórios e CMV, escolha De e Até e clique em Recalcular. No bloco Faturamento por dia, selecione o dia, informe o valor e clique em Salvar faturamento. Depois leia CMV, percentual, Desperdício, Consumo médio e Reposição sugerida; use Exportar relatório para gerar PDF ou planilha.",
      },
    ],
    dica: "O EstoQ não é um PDV. Vendas não entram automaticamente: o faturamento diário é informado em Relatórios e CMV. O sistema controla a mercadoria, não o caixa.",
    erros: [
      { pergunta: "Consumo e desperdício são a mesma coisa?", resposta: "Não. Consumo é o que virou preparo. Desperdício é o que foi perdido, venceu ou foi descartado. Separar os dois é o que permite enxergar o custo real." },
      { pergunta: "O saldo do sistema é sempre igual ao da geladeira?", resposta: "Só depois de uma contagem. O sistema acompanha entradas e baixas; o Balanço físico confirma o que existe de fato e corrige a diferença." },
    ],
    relacionados: ["primeiros-passos", "estoque-catalogo", "relatorios-cmv"],
  },
  {
    slug: "primeiros-passos",
    categoria: "comecando",
    titulo: "Primeiros passos no seu perfil",
    resumo: "Um roteiro curto para começar sem depender de treinamento longo.",
    palavrasChave: ["começar", "treinamento", "onboarding", "admin", "cozinha", "operacional", "nutricionista"],
    passos: [
      {
        titulo: "Administrador",
        onde: "Visão geral, Catálogo, Usuários, Entradas/Importar nota fiscal, Movimentações, Consumo, Desperdício, Balanço físico e Relatórios e CMV.",
        texto: "1. Em Visão geral, confira alertas e o CMV dos últimos 30 dias. 2. Em Catálogo, cadastre produtos e categorias nas abas Produtos e Categorias. 3. Em Usuários, clique em Novo usuário. 4. Em Movimentações, use Importar nota fiscal ou Registrar entrada. 5. Em Consumo e Desperdício, acompanhe os lançamentos do dia; em Movimentações, filtre o Histórico por tipo, usuário e período. 6. Em Balanço físico, crie a contagem em Novo balanço e defina a frequência em Agendamento do balanço. 7. Em Relatórios e CMV, clique em Recalcular, preencha Faturamento por dia e Salvar faturamento e ajuste a Meta de CMV.",
      },
      {
        titulo: "Operacional",
        onde: "Estoque, Entradas, Importar nota fiscal, Consumo, Desperdício, Balanço físico e Catálogo (Consulta).",
        texto: "1. Consulte saldos e lotes em Estoque, clicando no nome do produto. 2. Em Entradas, clique em Registrar entrada; em Importar nota fiscal, envie o documento, clique em Ler nota fiscal e confirme os itens. 3. Em Consumo, informe as quantidades e confirme em Conferir itens do consumo. 4. Em Desperdício, use Registrar outra perda. 5. Em Balanço físico, clique em Iniciar contagem, preencha a Contagem física e clique em OK; a confirmação final é do ADMIN. 6. Em Catálogo, consulte produtos e categorias.",
      },
      {
        titulo: "Cozinha",
        onde: "Estoque, Consumo, Desperdício, Balanço físico e Catálogo (Consulta).",
        texto: "1. Em Estoque, busque o produto e abra a janela para ver lotes e validades. 2. Em Consumo, use Novo consumo, informe a quantidade e clique em Registrar consumo de X itens → Confirmar consumo. 3. Em Consumo, abra a embalagem em Abrir embalagem ou use Consumir no card Embalagens abertas. 4. Em Desperdício, registre a perda em Registrar outra perda. 5. Em Balanço físico, entre no balanço em andamento, preencha a Contagem física e clique em OK. 6. Em Catálogo, consulte os itens cadastrados.",
      },
      {
        titulo: "Nutricionista",
        onde: "Visão geral e Relatórios e CMV.",
        texto: "1. Em Visão geral, acompanhe indicadores, alertas e o CMV dos últimos 30 dias. 2. Em Relatórios e CMV, escolha De e Até e clique em Recalcular. 3. Em Faturamento por dia, selecione o dia, informe o valor e clique em Salvar faturamento. 4. Leia CMV, percentual, Desperdício, Consumo médio e Reposição sugerida e ajuste a Meta de CMV clicando em Salvar meta. 5. Use Exportar relatório para baixar PDF, planilha ou CSV.",
      },
    ],
    dica: "O botão ? no topo abre esta ajuda em qualquer tela. Em celular, o menu lateral também leva às mesmas funções.",
    relacionados: ["como-funciona", "usuarios-permissoes", "problemas-comuns"],
  },
  {
    slug: "estoque-catalogo",
    categoria: "estoque",
    titulo: "Estoque e catálogo",
    resumo: "Entenda saldo, mínimo, lotes, validade e o que cada situação significa.",
    perfis: ["ADMIN", "COZINHA", "OPERACIONAL"],
    imagem: {
      src: "/ajuda/estoque.jpg",
      alt: "Tela de Estoque do EstoQ com produtos, saldos, valores e situação de cada item.",
      legenda: "Filtre por situação para encontrar o que precisa de ação.",
    },
    palavrasChave: ["estoque", "saldo", "mínimo", "lote", "validade", "vencido", "embalagem aberta", "catálogo"],
    passos: [
      {
        titulo: "Consulte o saldo",
        onde: "Menu lateral → Estoque.",
        texto: "Abra Estoque e consulte as colunas Produto, Categoria, Unidade, Saldo, Valor em estoque, Mínimo e Situação. Use a busca Buscar produto, o filtro Situação do estoque, as caixas Só abaixo do mínimo e Com embalagem aberta, os filtros de coluna e o botão Atualizar. Os botões Registrar consumo e Registrar desperdício no topo levam direto às telas correspondentes.",
      },
      {
        titulo: "Leia a situação",
        onde: "Estoque → coluna Situação, filtro Situação do estoque e ordenação da coluna.",
        texto: "As etiquetas Vencido, Próximo do vencimento, Abaixo do mínimo, Embalagem aberta e Ok aparecem na coluna Situação. Selecione uma opção em Situação do estoque ou use a ordenação da coluna para ver primeiro os itens mais críticos.",
      },
      {
        titulo: "Confira lote e validade",
        onde: "Estoque → clique no nome do produto (janela do produto) → card Lotes.",
        texto: "Na janela do produto, confira Saldo físico, Valor em estoque e Faixa ideal. No card Lotes, veja Código, Entrada, Validade, Quantidade, Preço unitário e Situação; clique em Atualizar lotes se necessário. O consumo automático usa primeiro o lote válido com vencimento mais próximo.",
      },
      {
        titulo: "Cadastre no catálogo",
        onde: "Menu lateral → Catálogo → abas Produtos e Categorias (edição somente para ADMIN).",
        texto: "Em Catálogo → Produtos, o ADMIN clica em Novo produto, preenche Nome, Unidade de medida, Categoria, Código de barras e os Parâmetros de estoque (mínimo, médio, máximo, consumo manual, tempo de reposição e dias de alerta de validade) e clica em Salvar produto. Para categorias, use a aba Categorias → Nova categoria, informe Nome e Descrição e clique em Salvar.",
      },
      {
        titulo: "Mantenha a unidade correta",
        onde: "Catálogo → Produtos (cadastro) e Entradas/Importar nota fiscal (conversão na entrada).",
        texto: "A unidade definida no Catálogo é a base do saldo. Em Entradas, use Como informar a compra (Quantidade direta ou Por embalagem) e Unidade da compra; em Importar nota fiscal, ajuste Unidade no estoque e Unidades por item da nota ou Conteúdo de cada unidade da nota. O sistema converte apenas unidades compatíveis, como KG/G e L/ML.",
      },
    ],
    dica: "Estoque mínimo é um alerta de reposição, não um bloqueio. O sistema continua permitindo o consumo enquanto houver saldo.",
    erros: [
      { pergunta: "Por que o saldo ficou negativo?", resposta: "Alguma baixa foi maior que o saldo disponível ou uma contagem anterior não foi ajustada. Confira Movimentações, Consumo e o último Balanço." },
      { pergunta: "O produto não aparece na lista.", resposta: "Verifique a busca, os filtros de categoria e situação e se o produto está ativo no Catálogo. Produtos inativos não entram nas listas operacionais." },
    ],
    relacionados: ["entrada-manual", "nota-fiscal", "balanco-fisico"],
    acao: { rotulo: "Abrir Estoque", para: "/estoque" },
  },
  {
    slug: "entrada-manual",
    categoria: "estoque",
    titulo: "Registrar uma entrada manual",
    resumo: "Use quando a compra não veio de nota fiscal ou precisa ser lançada rapidamente.",
    perfis: ["ADMIN", "OPERACIONAL"],
    imagem: {
      src: "/ajuda/entrada-manual.jpg",
      alt: "Modal Registrar entrada do EstoQ com produto, lote, quantidade, valor pago e validade.",
      legenda: "O custo e a validade são opcionais, mas deixam o CMV e os alertas mais precisos.",
    },
    palavrasChave: ["entrada", "compra", "recebimento", "lote", "validade", "custo", "etiqueta"],
    passos: [
      {
        titulo: "Abra Entradas",
        onde: "Menu lateral → Entradas → botão Registrar entrada (OPERACIONAL); ADMIN em Movimentações → Registrar entrada.",
        texto: "Abra Entradas e clique em Registrar entrada, ou, no perfil ADMIN, abra Movimentações e clique em Registrar entrada. A janela Registrar entrada abre com o formulário de lançamento.",
      },
      {
        titulo: "Escolha o produto",
        onde: "Janela Registrar entrada → campos Produto e Como informar a compra.",
        texto: "Busque o produto pelo nome. Em Como informar a compra, escolha Quantidade direta ou Por embalagem; preencha Quantidade (ou Quantidade de embalagens, Conteúdo de cada embalagem e Unidade do conteúdo) e confira Unidade da compra e a prévia Entrada: X.",
      },
      {
        titulo: "Informe lote e validade",
        onde: "Janela Registrar entrada → campos Lote do fabricante, Validade e Observação.",
        texto: "Digite o Lote do fabricante impresso na embalagem, a Validade e, se quiser, uma Observação com fornecedor ou nota. A validade alimenta os alertas de vencimento e a ordem de consumo.",
      },
      {
        titulo: "Registre o custo",
        onde: "Janela Registrar entrada → campos Valor total pago (R$) e Entrada sem custo.",
        texto: "Informe o valor total pago em Valor total pago (R$). Se a entrada for doação ou produção interna, marque Entrada sem custo (doação, produção interna) e o valor fica zerado.",
      },
      {
        titulo: "Confirme e etiquete",
        onde: "Janela Registrar entrada → botão Registrar entrada; depois janela Imprimir etiqueta ou Entradas → Reimprimir etiquetas.",
        texto: "Clique em Registrar entrada no rodapé da janela. O saldo sobe na hora e a janela Imprimir etiqueta abre para você imprimir a etiqueta do lote. Para reimprimir depois, use Entradas → Reimprimir etiquetas → Imprimir etiqueta ou Movimentações → Imprimir etiqueta.",
      },
    ],
    dica: "Uma entrada manual não substitui a nota fiscal quando ela existe. A nota mantém fornecedor, chave e conferência dos itens.",
    erros: [
      { pergunta: "Informei a quantidade errada. Como corrijo?", resposta: "Uma entrada já registrada não deve ser editada por fora. Use uma movimentação de ajuste ou o Balanço físico para corrigir o saldo com histórico." },
      { pergunta: "Preciso informar validade sempre?", resposta: "Não. O campo é opcional, mas sem validade o sistema não consegue avisar sobre vencimento nem priorizar o lote." },
    ],
    relacionados: ["nota-fiscal", "estoque-catalogo", "desperdicio"],
    acao: { rotulo: "Registrar entrada", para: "/entradas" },
  },
  {
    slug: "nota-fiscal",
    categoria: "estoque",
    titulo: "Importar nota fiscal",
    resumo: "Leia o documento, confira as sugestões e confirme a entrada no estoque.",
    perfis: ["ADMIN", "OPERACIONAL"],
    imagem: {
      src: "/ajuda/notas-fiscais.jpg",
      alt: "Tela Importar nota fiscal do EstoQ com campos para PDF, XML ou até dez fotos da nota.",
      legenda: "Aceita PDF, XML, JPG ou PNG. O estoque só muda depois da confirmação.",
    },
    palavrasChave: ["nota fiscal", "nfe", "xml", "pdf", "foto", "importar", "fornecedor", "conferência"],
    passos: [
      {
        titulo: "Envie o documento",
        onde: "Menu lateral → Importar nota fiscal → card Documento da compra.",
        texto: "No campo Nota fiscal em PDF, XML, JPG ou PNG, selecione o arquivo ou use Fotografar a nota pelo celular. É aceito um PDF/XML ou até dez fotos da mesma nota, somando até 4 MB; ordene as páginas com Antes e Depois ou remova com Remover.",
      },
      {
        titulo: "Leia a nota",
        onde: "Importar nota fiscal → card Documento da compra → botão Ler nota fiscal.",
        texto: "Clique em Ler nota fiscal. O sistema abre o card NF-e com fornecedor, número, chave e itens extraídos. Nada é lançado no estoque até você confirmar; avisos aparecem no topo do card.",
      },
      {
        titulo: "Confira os itens",
        onde: "Importar nota fiscal → cards de cada item da NF-e.",
        texto: "Em cada item, revise Incluir este item no estoque, Produto do catálogo ou Criar produto novo, Nome do novo produto, Categoria, Quantidade na nota, Unidade no estoque, Unidades por item da nota ou Conteúdo de cada unidade da nota, Custo total deste item (R$), Lote do fabricante e Validade. Se precisar ajustar o cadastro, clique em Abrir catálogo.",
      },
      {
        titulo: "Resolva as pendências",
        onde: "Importar nota fiscal → card NF-e (Categoria para todos os produtos novos) e card Confirmar entrada.",
        texto: "Defina a Categoria para todos os produtos novos ou escolha item por item. Em Confirmar entrada, marque Conferi os itens, os descontos e os custos rateados; as pendências aparecem na lista e a soma dos custos precisa fechar o total da nota.",
      },
      {
        titulo: "Confirme a entrada",
        onde: "Importar nota fiscal → card Confirmar entrada → botão Confirmar entrada no estoque.",
        texto: "Com as pendências resolvidas e a conferência marcada, clique em Confirmar entrada no estoque. Produtos, lotes e saldo são atualizados; se a nota já foi importada, o sistema avisa e não duplica o estoque.",
      },
      {
        titulo: "Imprima as etiquetas",
        onde: "Importar nota fiscal → card Etiquete os itens recebidos → botão Imprimir etiquetas desta entrada.",
        texto: "Depois da confirmação, clique em Imprimir etiquetas desta entrada, confira a prévia na janela Etiquetas desta entrada e imprima para identificar lote e validade dos produtos recebidos.",
      },
    ],
    dica: "A leitura automática é uma sugestão, não uma aprovação. A conferência humana evita erro de unidade e de produto parecido.",
    erros: [
      { pergunta: "A nota foi lida com um produto errado.", resposta: "Altere o produto na revisão antes de confirmar. Se a nota já foi confirmada, corrija o saldo por ajuste ou balanço; não reimporte a mesma nota esperando duplicar." },
      { pergunta: "O sistema não reconheceu a unidade.", resposta: "Escolha a unidade de estoque e informe o fator de conversão. Exemplo: uma caixa com 12 unidades recebidas como UN." },
      { pergunta: "O arquivo não é aceito.", resposta: "Confira o formato (PDF, XML, JPG ou PNG), o tamanho total de até 4 MB e se as fotos são legíveis e estão na ordem correta." },
    ],
    relacionados: ["entrada-manual", "estoque-catalogo", "balanco-fisico"],
    acao: { rotulo: "Importar nota fiscal", para: "/notas-fiscais" },
  },
  {
    slug: "consumo",
    categoria: "operacao",
    titulo: "Registrar consumo",
    resumo: "Baixe do estoque o que a cozinha usou, com lote automático ou escolhido.",
    perfis: ["ADMIN", "COZINHA", "OPERACIONAL"],
    imagem: {
      src: "/ajuda/consumo.jpg",
      alt: "Tela de Consumo do EstoQ com busca, categorias, saldo disponível e cartões de produtos.",
      legenda: "Preencha a quantidade: o produto entra na seleção e o saldo é conferido antes de registrar.",
    },
    palavrasChave: ["consumo", "baixa", "cozinha", "lote", "embalagem aberta", "preparo", "impressão"],
    passos: [
      {
        titulo: "Escolha o produto",
        onde: "Menu lateral → Consumo → card Novo consumo.",
        texto: "Use a busca Buscar produto ou os botões de categoria. Cada cartão mostra Disponível: X unidade; para selecionar, informe a quantidade no controle de quantidade do produto. Você também pode chegar com o produto já escolhido por Estoque → Registrar consumo.",
      },
      {
        titulo: "Informe a quantidade",
        onde: "Consumo → card Novo consumo → botões −, +, atalhos +1/+2/+5 e botão de quantidade.",
        texto: "Digite a quantidade no painel Quantidade de [produto] ou use −, + e os atalhos de quantidade. Para remover, zere ou clique em Remover. Marque Somente selecionados para revisar o que já foi escolhido e use Limpar busca para voltar à lista completa.",
      },
      {
        titulo: "Defina o lote",
        onde: "Consumo → card Novo consumo → botão Lote e observação (janela Detalhes de [produto]).",
        texto: "Por padrão, o sistema usa o lote válido com vencimento mais próximo e a embalagem aberta antes da fechada. Para trocar, abra Lote e observação, selecione o Lote ou mantenha Escolha automática, preencha Observação (opcional) e clique em Pronto; use Usar lote automático para voltar à regra padrão.",
      },
      {
        titulo: "Abra embalagens",
        onde: "Consumo → botão Abrir embalagem no topo ou card Embalagens abertas → botão Consumir.",
        texto: "Clique em Abrir embalagem, preencha os dados do pacote, bolsa ou vasilhame e confirme. A embalagem aparece no card Embalagens abertas; clique em Consumir para lançar o que foi usado. O restante é consumido antes da próxima embalagem fechada.",
      },
      {
        titulo: "Confirme o consumo",
        onde: "Consumo → card Novo consumo → botão Registrar consumo de X itens → janela Conferir itens do consumo.",
        texto: "Clique em Registrar consumo de X itens, revise os produtos e quantidades na janela Conferir itens do consumo e escolha Voltar para editar, Imprimir lista ou Confirmar consumo. A impressão antes de confirmar não altera o estoque; em caso de falha, use Tentar novamente sem registrar duas vezes.",
      },
      {
        titulo: "Feche o dia",
        onde: "Consumo → card Consumo do dia.",
        texto: "Escolha o Dia do consumo no campo de data para ver os lançamentos daquele dia, o Custo registrado e a tabela com Quando, Produto, Lote, Quantidade e Custo. Use Imprimir lista do dia para gerar a lista consolidada e Atualizar para recarregar.",
      },
    ],
    dica: "Uma falha no envio desfaz o lote inteiro de consumo. A seleção permanece para você corrigir e tentar de novo; não registre duas vezes.",
    erros: [
      { pergunta: "O saldo disponível é menor do que preciso.", resposta: "Confira entradas e balanços recentes. Se a mercadoria existe fisicamente, faça a contagem no Balanço físico antes de consumir." },
      { pergunta: "Quantidade fracionada não é aceita.", resposta: "Use ponto ou vírgula conforme o campo e respeite a unidade: KG/L aceitam decimais; UN normalmente é inteiro. O limite é de três casas decimais." },
      { pergunta: "Registrei o consumo errado.", resposta: "Não repita a baixa. Use o Balanço físico para corrigir a diferença ou solicite ao Administrador um ajuste com histórico." },
    ],
    relacionados: ["estoque-catalogo", "desperdicio", "balanco-fisico"],
    acao: { rotulo: "Abrir Consumo", para: "/consumo" },
  },
  {
    slug: "desperdicio",
    categoria: "operacao",
    titulo: "Registrar desperdício",
    resumo: "Separe a perda do consumo normal e entenda o efeito no custo.",
    perfis: ["ADMIN", "COZINHA", "OPERACIONAL"],
    imagem: {
      src: "/print/desperdicio.jpg",
      alt: "Histórico de desperdício do EstoQ com motivo, quantidade e prejuízo de cada lançamento.",
      legenda: "O motivo da perda é o que permite comparar vencimento, preparo e sobra.",
    },
    palavrasChave: ["desperdício", "perda", "vencido", "descarte", "sobra", "motivo", "prejuízo"],
    passos: [
      {
        titulo: "Escolha o item",
        onde: "Menu lateral → Desperdício → cards Itens para excluir do estoque, Registrar outra perda e Embalagens abertas.",
        texto: "O ADMIN usa Itens para excluir do estoque, filtra Lotes vencidos ou Todos os lotes com saldo, busca o produto e clica em Excluir do estoque. Qualquer perfil operacional usa Registrar outra perda → campo Produto; para sobras de embalagens, use Registrar desperdício no card Embalagens abertas.",
      },
      {
        titulo: "Escolha o motivo",
        onde: "Desperdício → card Registrar outra perda ou janela Excluir do estoque → campo Motivo.",
        texto: "Selecione o Motivo: Vencimento, Deterioração, Preparo incorreto, Sobra não aproveitada ou Outro. Se escolher Outro, preencha Descreva o motivo; use Observação (opcional) para notas internas e clique em Registrar desperdício ou Confirmar exclusão do estoque.",
      },
      {
        titulo: "Informe quantidade e lote",
        onde: "Desperdício → card Registrar outra perda → campos Quantidade descartada, Escolho o lote manualmente e Lote descartado.",
        texto: "Informe a Quantidade descartada dentro do saldo disponível. Para escolher o lote, marque Escolho o lote manualmente e selecione em Lote descartado; sem marcar, o sistema aplica a regra FIFO. Para itens vencidos, use o card Itens para excluir do estoque com Situação Lotes vencidos.",
      },
      {
        titulo: "Confirme o descarte",
        onde: "Desperdício → botão Registrar desperdício (ou Confirmar exclusão do estoque) e card Histórico geral de desperdício.",
        texto: "Clique em Registrar desperdício ou Confirmar exclusão do estoque. O saldo cai na hora e o lançamento entra em Histórico geral de desperdício; acompanhe os filtros Buscar produto ou lote, Motivo da perda, De e Até.",
      },
      {
        titulo: "Acompanhe o prejuízo",
        onde: "Desperdício → card Histórico geral de desperdício e Relatórios e CMV → card Desperdício.",
        texto: "No Histórico geral de desperdício, veja o total Prejuízo e a tabela com Quando, Produto, Lote, Quantidade, Motivo, Prejuízo e Estoque. Em Relatórios e CMV, escolha o período, clique em Recalcular e leia o card Desperdício em Por motivo e Lançamentos.",
      },
    ],
    dica: "A diferença negativa encontrada no balanço também aparece como desperdício, com motivo próprio. Isso mantém o ajuste rastreável.",
    erros: [
      { pergunta: "Desperdício e ajuste de balanço são iguais?", resposta: "Não. O descarte é uma perda registrada no dia. O ajuste de balanço corrige a diferença entre o físico e o sistema. Os dois aparecem no histórico, mas com origens diferentes." },
      { pergunta: "Posso desfazer um desperdício?", resposta: "O histórico é preservado. Se o lançamento estiver errado, registre a correção pelo balanço ou peça orientação ao Administrador; não crie uma entrada fictícia." },
    ],
    relacionados: ["consumo", "balanco-fisico", "relatorios-cmv"],
    acao: { rotulo: "Abrir Desperdício", para: "/desperdicio" },
  },
  {
    slug: "balanco-fisico",
    categoria: "operacao",
    titulo: "Fazer o balanço físico",
    resumo: "Conte o estoque real, compare com o sistema e confirme os ajustes.",
    perfis: ["ADMIN", "COZINHA", "OPERACIONAL"],
    imagem: {
      src: "/print/balanco.jpg",
      alt: "Balanço físico do EstoQ com contagem em andamento e comparação entre sistema e físico.",
      legenda: "A contagem mostra o saldo do sistema, o físico e a diferença de cada item.",
    },
    palavrasChave: ["balanço", "contagem", "inventário", "divergência", "ajuste", "físico", "sistema"],
    passos: [
      {
        titulo: "Crie o balanço",
        onde: "Menu lateral → Balanço físico → botão Novo balanço (janela Novo balanço); agendamento no card Agendamento do balanço (ADMIN).",
        texto: "Clique em Novo balanço, escolha Abrangência Geral — todos os produtos ativos ou Parcial — por categoria(s) de alimento, selecione as categorias e clique em Criar balanço. Depois, no card Balanços, clique em Iniciar contagem. O ADMIN pode definir a frequência em Agendamento do balanço e clicar em Criar agendamento ou Salvar agendamento.",
      },
      {
        titulo: "Conte o físico",
        onde: "Balanço físico → card Balanços → Iniciar contagem → coluna Contagem física → botão OK.",
        texto: "Expanda o balanço e preencha a Contagem física de cada produto na unidade indicada. Confira o Resultado e clique em OK para salvar o item; cada item confirmado fica salvo na hora e você pode continuar depois.",
      },
      {
        titulo: "Compare com o sistema",
        onde: "Balanço físico → card Balanços → colunas Sistema, Contagem física e Resultado.",
        texto: "Acompanhe o contador itens contados e a barra de progresso. Itens sem contagem ficam pendentes e mostram o saldo do sistema, mas não são ajustados. O ADMIN pode clicar em Aceitar saldo do sistema para preencher os pendentes com o saldo atual, após confirmar a janela Aceitar saldo do sistema?.",
      },
      {
        titulo: "Finalize",
        onde: "Balanço físico → card Balanços → botões Confirmar balanço e Gerar ajustes de estoque (ADMIN).",
        texto: "A equipe operacional inicia e conta; quando todos os itens estiverem contados, o ADMIN clica em Confirmar balanço (ou Finalizar sem itens, se o balanço tiver 0 itens). Depois, se houver diferenças pendentes, clique em Gerar ajustes de estoque para aplicar os ajustes.",
      },
      {
        titulo: "Veja a diferença negativa",
        onde: "Desperdício → card Histórico geral de desperdício (filtro Motivo da perda) e Relatórios e CMV → card Desperdício.",
        texto: "Quando os ajustes são aplicados, a diferença negativa entra no Histórico geral de desperdício com o motivo Diferença negativa de balanço. Filtre por esse motivo e período em Desperdício e confira também o card Desperdício em Relatórios e CMV.",
      },
    ],
    dica: "No Balanço físico, o botão Aceitar saldo do sistema é uma decisão consciente: use quando a contagem não foi feita e você quer manter o saldo atual, não quando há divergência real.",
    erros: [
      { pergunta: "A contagem divergiu. O que faço?", resposta: "Confira se a unidade e o lote estão certos, se há entrada ou consumo não lançado e conte novamente. Só então finalize o balanço." },
      { pergunta: "Posso deixar itens sem contar?", resposta: "Sim, mas eles não serão ajustados. O balanço fica com pendências e a diferença desses itens continua fora do cálculo." },
    ],
    relacionados: ["desperdicio", "estoque-catalogo", "relatorios-cmv"],
    acao: { rotulo: "Abrir Balanço físico", para: "/balanco" },
  },
  {
    slug: "relatorios-cmv",
    categoria: "analise",
    titulo: "Relatórios, faturamento e CMV",
    resumo: "O coração do EstoQ: entenda o CMV, informe o faturamento e acompanhe o custo real da cozinha.",
    perfis: ["ADMIN", "NUTRICIONISTA"],
    imagem: {
      src: "/ajuda/relatorios-cmv.jpg",
      alt: "Tela de Relatórios e CMV do EstoQ com CMV de R$ 528,90, percentual atual de 30%, meta de 45% e faturamento do período.",
      legenda: "CMV, faturamento, consumo e desperdício são lidos no mesmo período.",
    },
    palavrasChave: ["relatório", "relatórios", "cmv", "faturamento", "receita", "meta", "pdf", "excel", "xls", "csv", "custo", "margem", "desperdício", "consumo", "fechamento"],
    passos: [
      {
        titulo: "Escolha o período",
        onde: "Menu lateral → Relatórios e CMV → card Período dos relatórios e CMV.",
        texto: "Preencha os campos De e Até e clique em Recalcular. O CMV, os blocos de consumo e desperdício e a exportação usam o mesmo intervalo. Na Visão geral, o botão Ver relatório destes 30 dias abre esta tela com o período preenchido.",
      },
      {
        titulo: "Informe o faturamento",
        onde: "Relatórios e CMV → card Período dos relatórios e CMV → bloco Faturamento por dia (também na Visão geral).",
        texto: "Selecione o Dia do faturamento, preencha Faturamento do dia (R$) e clique em Salvar faturamento. R$ 0 significa dia sem vendas; campo vazio é dia pendente. Use Ver dias do período e Editar para corrigir qualquer data. Administrador e Nutricionista podem salvar.",
      },
      {
        titulo: "Leia o CMV em reais",
        onde: "Relatórios e CMV → card Período dos relatórios e CMV → painel CMV e tabela de composição.",
        texto: "Leia o valor em CMV e confira as linhas Estoque no início do período, + Compras no período, − Estoque no fim do período e CMV do período. A fórmula é CMV = estoque inicial + compras − estoque final: quanto custou a mercadoria que passou pela cozinha.",
      },
      {
        titulo: "Leia o percentual",
        onde: "Relatórios e CMV → card Período dos relatórios e CMV → medidor Percentual de CMV e tabela de composição.",
        texto: "O percentual é CMV ÷ faturamento do período e aparece no medidor Percentual de CMV. Ele permite comparar períodos e cozinhas de tamanhos diferentes; se faltar faturamento, o percentual fica pendente.",
      },
      {
        titulo: "Confira o que compõe o custo",
        onde: "Relatórios e CMV → card Período dos relatórios e CMV → tabela ao lado do CMV e cards Desperdício e Consumo médio.",
        texto: "Na tabela ao lado do CMV, leia Consumo registrado, Desperdício, % de desperdício sobre o CMV, Ajustes positivos em balanços e Diferença para a meta. Role a tela para conferir os cards Desperdício e Consumo médio e explicar o resultado, não só o total.",
      },
      {
        titulo: "Resolva o pendente",
        onde: "Relatórios e CMV → card Período dos relatórios e CMV → aviso de percentual pendente e bloco Faturamento por dia.",
        texto: "Se aparecer Percentual pendente: faltam X dia(s) de faturamento, abra Ver dias do período, localize as datas como Não informado e clique em Editar. Preencha o valor ou R$ 0 nos dias sem venda e clique em Salvar faturamento.",
      },
      {
        titulo: "Compare com a meta",
        onde: "Relatórios e CMV → card Meta de CMV e card Período dos relatórios e CMV (medidor e tabela).",
        texto: "Em Meta de CMV, preencha Percentual ideal de CMV (%) e clique em Salvar meta. O medidor Percentual de CMV e a linha Diferença para a meta mostram em pontos percentuais se o período ficou acima ou abaixo da meta; o valor também aparece na Visão geral.",
      },
      {
        titulo: "Acompanhe mês a mês",
        onde: "Relatórios e CMV → card CMV mês a mês no período.",
        texto: "Veja o gráfico e a tabela com Período, CMV, Compras e Desperdício. Para ampliar o histórico, altere De e Até no topo e clique em Recalcular. Uma compra grande pode distorcer um mês; olhe a tendência antes de concluir.",
      },
      {
        titulo: "Exporte",
        onde: "Relatórios e CMV → card Exportar relatórios → botão Exportar relatório (janela Exportar relatório).",
        texto: "Clique em Exportar relatório, escolha o Relatório (grupos Estoque, Consumo e perdas ou Financeiro) e o Formato (Planilha, PDF ou CSV) e confirme em Exportar XLS, Exportar PDF ou Exportar CSV. O período usado aparece no campo Período da janela.",
      },
    ],
    dica: "Relatório bom é relatório usado: feche o faturamento todo dia, revise o CMV toda semana e compare o fechamento do mês com a meta. O número sozinho não decide nada; a rotina sim.",
    erros: [
      { pergunta: "Por que o percentual está pendente?", resposta: "Falta faturamento em pelo menos um dia do período. Informe R$ 0 nos dias sem venda para fechar a base." },
      { pergunta: "Corrigi o faturamento de uma data. Ele somou duas vezes?", resposta: "Não. Cada restaurante tem um valor por data; salvar de novo atualiza o mesmo dia." },
      { pergunta: "O relatório não inclui uma venda.", resposta: "O EstoQ não lê vendas de PDV. O faturamento é informado manualmente por dia." },
      { pergunta: "O CMV mudou depois de um balanço. Isso é normal?", resposta: "Sim. O balanço ajusta o estoque final e as diferenças entram no período. Se a contagem foi feita depois do fechamento, refaça a análise com o novo saldo." },
      { pergunta: "Por que o CMV de um mês veio muito alto?", resposta: "Compras concentradas, estoque inicial baixo ou consumo não registrado podem elevar o CMV. Confira compras, balanços e lançamentos antes de comparar com a meta." },
    ],
    relacionados: ["guia-dos-relatorios", "rotina-de-relatorios", "desperdicio"],
    acao: { rotulo: "Abrir Relatórios e CMV", para: "/relatorios" },
  },
  {
    slug: "guia-dos-relatorios",
    categoria: "analise",
    titulo: "Guia dos relatórios",
    resumo: "O que cada bloco mostra, para que serve e qual decisão ele ajuda a tomar.",
    perfis: ["ADMIN", "NUTRICIONISTA"],
    imagem: {
      src: "/ajuda/relatorios-blocos.jpg",
      alt: "Blocos de Desperdício e Consumo médio do EstoQ, com prejuízo por motivo, lançamentos e média diária por produto.",
      legenda: "Desperdício e consumo médio mostram onde agir para reduzir o custo.",
    },
    palavrasChave: ["relatórios", "blocos", "cmv mensal", "desperdício", "consumo médio", "reposição", "exportação", "meta", "indicadores", "análise", "prejuízo"],
    passos: [
      {
        titulo: "CMV do período",
        onde: "Menu lateral → Relatórios e CMV → card Período dos relatórios e CMV.",
        texto: "Ajuste De e Até, clique em Recalcular e leia o painel CMV e a tabela com Estoque no início do período, + Compras no período, − Estoque no fim do período, CMV do período e Faturamento usado no cálculo. Comece por ele para saber quanto custou a operação.",
      },
      {
        titulo: "Faturamento por dia",
        onde: "Relatórios e CMV → card Período dos relatórios e CMV → bloco Faturamento por dia (também na Visão geral).",
        texto: "Em Faturamento por dia, selecione o Dia do faturamento, informe o valor em Faturamento do dia (R$) e clique em Salvar faturamento. Feche todos os dias, inclusive os sem venda (R$ 0); use Ver dias do período e Editar para corrigir qualquer data.",
      },
      {
        titulo: "CMV mês a mês",
        onde: "Relatórios e CMV → card CMV mês a mês no período.",
        texto: "Leia o gráfico e a tabela com Período, CMV, Compras e Desperdício. Para analisar mais meses, amplie De e Até no topo e clique em Recalcular; use os números para separar um mês atípico de uma tendência de alta.",
      },
      {
        titulo: "Desperdício",
        onde: "Relatórios e CMV → card Desperdício; o detalhe fica em Desperdício → Histórico geral de desperdício.",
        texto: "No card Desperdício, veja o total Prejuízo, o gráfico Por motivo e a tabela Lançamentos. Para investigar uma perda, abra Desperdício → Histórico geral de desperdício e filtre por Motivo da perda, De e Até; ataque a causa: validade, sobra, deterioração ou erro de preparo.",
      },
      {
        titulo: "Consumo médio",
        onde: "Relatórios e CMV → card Consumo médio.",
        texto: "Leia o Custo médio por dia da semana e a tabela Consumo médio diário por produto, com Total no período e Média/dia. Ajuste De e Até e clique em Recalcular para mudar o período; use os números para dimensionar compras e produção.",
      },
      {
        titulo: "Reposição sugerida",
        onde: "Relatórios e CMV → card Reposição sugerida.",
        texto: "Expanda o card e veja Produto, Categoria, Saldo, Mínimo, Consumo/dia e Comprar. A origem mostra se a média é Automático (histórico) ou Manual (sem histórico). Para definir a média manual, o ADMIN abre Catálogo → Produtos, edita o produto, preenche Consumo diário manual (sem histórico) e clica em Salvar produto.",
      },
      {
        titulo: "Meta de CMV",
        onde: "Relatórios e CMV → card Meta de CMV.",
        texto: "Digite o Percentual ideal de CMV (%) e clique em Salvar meta. A meta aparece na comparação do período, no medidor Percentual de CMV e na Visão geral; ajuste com base na realidade da operação.",
      },
      {
        titulo: "Exportar relatórios",
        onde: "Relatórios e CMV → card Exportar relatórios → botão Exportar relatório (janela Exportar relatório).",
        texto: "Clique em Exportar relatório, escolha o Relatório e o Formato (Planilha, PDF ou CSV) e clique em Exportar. São 11 relatórios: Estoque atual, Próximos vencimentos, Vencidos, Embalagens abertas, Reposição sugerida, Consumo médio, Consumo por dia da semana, Desperdício, Faturamento, CMV e CMV mensal. Estoque, vencimentos, embalagens e reposição usam a posição atual; os demais usam o período.",
      },
      {
        titulo: "Leia em conjunto",
        onde: "Relatórios e CMV → cards CMV do período, Desperdício, Consumo médio e Reposição sugerida; exportação em Exportar relatórios.",
        texto: "Mantenha o mesmo período em todos os cards. CMV alto com desperdício alto pede uma ação diferente de CMV alto com compras concentradas; cruze os blocos e exporte o relatório em Exportar relatório para discutir os números com a equipe antes de decidir.",
      },
    ],
    dica: "Use sempre o mesmo período ao comparar. Um CMV de 30% em 30 dias não se compara com um CMV de 30% em 7 dias sem olhar o volume e as compras.",
    erros: [
      { pergunta: "O gráfico mensal está vazio.", resposta: "O histórico aparece conforme os meses têm movimentação no período. Amplie o intervalo ou confira se há compras e consumo no mês." },
      { pergunta: "A reposição sugerida não mostra nada.", resposta: "Sem consumo médio positivo, não há sugestão. Registre o consumo ou cadastre uma média manual no produto." },
      { pergunta: "O consumo médio parece baixo.", resposta: "Ele divide o total pelo número de dias do período. Dias sem lançamento reduzem a média; confira se o consumo foi registrado todos os dias." },
      { pergunta: "Exportei estoque e não veio o período.", resposta: "Estoque atual, vencimentos, embalagens abertas e reposição usam a posição de hoje. O período vale para consumo, desperdício, faturamento e CMV." },
    ],
    relacionados: ["relatorios-cmv", "rotina-de-relatorios", "desperdicio"],
    acao: { rotulo: "Abrir Relatórios e CMV", para: "/relatorios" },
  },
  {
    slug: "rotina-de-relatorios",
    categoria: "analise",
    titulo: "Transformar relatórios em decisão",
    resumo: "O que olhar todo dia, toda semana e no fechamento do mês para o CMV virar ação.",
    perfis: ["ADMIN", "NUTRICIONISTA"],
    imagem: {
      src: "/ajuda/relatorios-exportar.jpg",
      alt: "Janela Exportar relatório do EstoQ com escolha do relatório, formato e período.",
      legenda: "Exporte o fechamento em PDF ou planilha para compartilhar com a equipe.",
    },
    palavrasChave: ["rotina", "análise", "fechamento", "semanal", "mensal", "cmv", "meta", "decisão", "reunião", "equipe", "exportar"],
    passos: [
      {
        titulo: "Todo dia: feche o faturamento",
        onde: "Relatórios e CMV → card Período dos relatórios e CMV → bloco Faturamento por dia (ou Visão geral → CMV).",
        texto: "Selecione o Dia do faturamento, preencha Faturamento do dia (R$) e clique em Salvar faturamento. Informe o total de vendas do dia, mesmo quando for R$ 0; sem essa base, o percentual do CMV fica pendente.",
      },
      {
        titulo: "Toda semana: olhe o consumo",
        onde: "Relatórios e CMV → card Consumo médio; detalhe em Consumo → card Consumo do dia.",
        texto: "Ajuste De e Até e clique em Recalcular. Compare o Custo médio por dia da semana e a tabela Consumo médio diário por produto; se algo parecer fora do padrão, abra Consumo → Consumo do dia e filtre a data para revisar os lançamentos. Ajuste porções, produção e compras antes que o desvio vire rotina.",
      },
      {
        titulo: "Toda semana: ataque o desperdício",
        onde: "Relatórios e CMV → card Desperdício; detalhe em Desperdício → Histórico geral de desperdício.",
        texto: "No card Desperdício, veja Prejuízo, Por motivo e Lançamentos. Para detalhar, abra Desperdício → Histórico geral de desperdício, filtre Motivo da perda, De e Até e identifique a causa. Se validade lidera, revise recebimento e giro; se sobra lidera, revise porcionamento e produção.",
      },
      {
        titulo: "Toda semana: planeje a reposição",
        onde: "Relatórios e CMV → card Reposição sugerida; média manual em Catálogo → Produtos.",
        texto: "Expanda Reposição sugerida e use a coluna Comprar e o Consumo/dia como ponto de partida. Confirme com a escala, o menu e a sazonalidade antes de comprar; o ADMIN pode ajustar a média em Catálogo → Produtos → Editar → Consumo diário manual (sem histórico) → Salvar produto.",
      },
      {
        titulo: "Todo mês: feche o CMV",
        onde: "Relatórios e CMV → card Período dos relatórios e CMV e card CMV mês a mês; contagens em Balanço físico.",
        texto: "Defina o mês em De e Até, clique em Recalcular e confira Estoque no início do período, + Compras, − Estoque no fim do período e CMV do período. O balanço precisa estar concluído (e os ajustes aplicados pelo ADMIN em Balanço físico → Balanços → Gerar ajustes de estoque) antes de comparar o percentual com a meta.",
      },
      {
        titulo: "Todo mês: compare a meta",
        onde: "Relatórios e CMV → medidor Percentual de CMV, linha Diferença para a meta, card CMV mês a mês e card Meta de CMV.",
        texto: "Olhe a Diferença para a meta em pontos percentuais e a tendência em CMV mês a mês. Se a meta estiver desatualizada, ajuste em Meta de CMV → Percentual ideal de CMV (%) → Salvar meta. Uma oscilação isolada não é diagnóstico.",
      },
      {
        titulo: "Registre a decisão",
        onde: "Relatórios e CMV → Exportar relatórios e campos Observação em Entradas, Consumo e Desperdício.",
        texto: "Não há uma tela de plano de ação: exporte o PDF ou planilha em Relatórios e CMV → Exportar relatório e anote em sua ata ou documento o que mudou (compra, ficha técnica, porção, fornecedor). Registre observações nos lançamentos em Entradas, Consumo → Lote e observação e Desperdício → Observação, e acompanhe o efeito no mês seguinte.",
      },
      {
        titulo: "Compartilhe",
        onde: "Relatórios e CMV → card Exportar relatórios → botão Exportar relatório (janela Exportar relatório).",
        texto: "Clique em Exportar relatório, escolha o Relatório e o Formato PDF, Planilha ou CSV e clique em Exportar. Use o mesmo período definido no topo da tela e explique o que cada número significa na reunião com a equipe.",
      },
    ],
    dica: "Uma rotina de 15 minutos por semana rende mais do que uma análise extensa uma vez por ano. Compare períodos equivalentes e aja sobre uma causa por vez.",
    erros: [
      { pergunta: "Não tenho faturamento de todos os dias.", resposta: "Preencha os dias que faltam, usando R$ 0 para dias sem venda. Só então o percentual do CMV será calculado." },
      { pergunta: "Meu CMV oscila muito.", resposta: "Compras concentradas, balanços e consumo não lançado explicam boa parte da oscilação. Olhe a tendência de três meses e confirme os lançamentos." },
      { pergunta: "Como sei se o CMV está bom?", resposta: "Compare com a meta do restaurante e com o próprio histórico. O ideal depende do menu, do mix de vendas e do padrão de compras." },
      { pergunta: "Por onde começo?", resposta: "Feche o faturamento e faça um balanço. Com a base confiável, comece pelo CMV e pelo desperdício; depois avance para consumo e reposição." },
    ],
    relacionados: ["relatorios-cmv", "guia-dos-relatorios", "balanco-fisico"],
    acao: { rotulo: "Abrir Relatórios e CMV", para: "/relatorios" },
  },
  {
    slug: "usuarios-permissoes",
    categoria: "acesso",
    titulo: "Usuários e permissões",
    resumo: "Quem pode fazer o quê e como o Administrador libera o acesso da equipe.",
    imagem: {
      src: "/ajuda/usuarios.jpg",
      alt: "Tela de Usuários do EstoQ com nome, e-mail, perfil, situação e ações.",
      legenda: "O perfil define as telas e as operações disponíveis para cada pessoa.",
    },
    palavrasChave: ["usuário", "perfil", "permissão", "admin", "cozinha", "operacional", "nutricionista", "acesso", "senha"],
    passos: [
      {
        titulo: "Administrador",
        onde: "Menu lateral: Visão geral, Estoque, Consumo, Desperdício, Movimentações, Balanço físico, Relatórios e CMV, Catálogo e Usuários.",
        texto: "Configura o restaurante em Catálogo (Produtos e Categorias), gerencia a equipe em Usuários, lança compras em Movimentações → Importar nota fiscal ou Registrar entrada, acompanha Consumo e Desperdício, cria e agenda contagens em Balanço físico e analisa tudo em Relatórios e CMV.",
      },
      {
        titulo: "Operacional",
        onde: "Menu lateral: Estoque, Consumo, Desperdício, Balanço físico, Entradas, Importar nota fiscal e Catálogo (Consulta).",
        texto: "Opera o dia a dia: consulta saldos em Estoque, registra compras em Entradas → Registrar entrada e Importar nota fiscal, baixa consumo em Consumo, lança perdas em Desperdício e conta itens em Balanço físico. Não acessa Movimentações, Usuários, Relatórios e CMV nem edita o Catálogo.",
      },
      {
        titulo: "Cozinha",
        onde: "Menu lateral: Estoque, Consumo, Desperdício, Balanço físico e Catálogo (Consulta).",
        texto: "Perfil operacional de cozinha: consulta saldos e lotes em Estoque, registra consumo em Consumo (incluindo Abrir embalagem), lança perdas em Desperdício e participa da contagem em Balanço físico. Não vê Entradas, Importar nota fiscal, Movimentações, Usuários nem Relatórios e CMV, e consulta o Catálogo somente para leitura.",
      },
      {
        titulo: "Nutricionista",
        onde: "Menu lateral: Visão geral e Relatórios e CMV.",
        texto: "Acompanha indicadores em Visão geral e analisa o CMV em Relatórios e CMV, incluindo o faturamento diário no bloco Faturamento por dia e a Meta de CMV. Não opera Estoque, Consumo, Desperdício, Balanço físico, Entradas nem Usuários.",
      },
      {
        titulo: "Cadastre a equipe",
        onde: "Menu lateral → Usuários → botão Novo usuário (janela Novo usuário).",
        texto: "O Administrador abre Usuários, clica em Novo usuário, preenche Nome, E-mail, Perfil, Senha e Confirmar senha e clica em Salvar. Na lista Equipe, use Editar para alterar dados e o botão de situação na linha do usuário para desativar ou reativar o acesso sem apagar o histórico.",
      },
      {
        titulo: "Redefina uma senha",
        onde: "Usuários → Editar (janela Editar [nome]) → Nova senha e Confirmar senha → Salvar; PLATAFORMA em Restaurantes → Redefinir senha.",
        texto: "O Administrador abre Usuários, clica em Editar no usuário, preenche Nova senha (deixe vazio para manter) e Confirmar senha e clica em Salvar. Se o próprio Administrador perdeu o acesso, a equipe de plataforma entra em Restaurantes, clica em Redefinir senha, informa Nova senha do administrador e Confirmar senha e clica em Salvar nova senha.",
      },
    ],
    dica: "Dê a cada pessoa o menor perfil que resolve o trabalho dela. Isso reduz erro operacional e deixa o histórico mais confiável.",
    erros: [
      { pergunta: "A pessoa entrou, mas não vê uma tela.", resposta: "Confira o perfil do usuário. O menu e as rotas mudam conforme as permissões; não é possível liberar uma tela isolada sem mudar o perfil." },
      { pergunta: "Desativei um usuário. O histórico some?", resposta: "Não. A desativação bloqueia o acesso, mas preserva os registros e o nome de quem fez cada movimentação." },
    ],
    relacionados: ["problemas-comuns", "primeiros-passos", "plataforma"],
  },
  {
    slug: "problemas-comuns",
    categoria: "acesso",
    titulo: "Problemas comuns",
    resumo: "Respostas curtas para acesso, sessão, saldo, nota fiscal e impressão.",
    palavrasChave: ["problema", "erro", "senha", "login", "sessão", "saldo", "impressão", "suporte", "lento"],
    imagem: {
      src: "/print/alertas.jpg",
      alt: "Central de alertas do EstoQ com avisos de estoque baixo e lote vencido.",
      legenda: "A central de alertas no topo reúne vencimentos, estoque baixo e pendências.",
    },
    passos: [
      {
        titulo: "Não consigo entrar",
        onde: "Tela de login (fora do sistema) e, para o ADMIN, menu lateral → Usuários.",
        texto: "Na tela de login, confira E-mail e Senha, use Mostrar senha se precisar e clique em Entrar. Se aparecer confirmação de e-mail pendente, clique em Reenviar confirmação de e-mail. Se a conta foi desativada, o ADMIN abre Usuários, localiza a pessoa e usa o botão de reativar; se a senha foi esquecida, o ADMIN abre Usuários → Editar, define Nova senha e Confirmar senha e clica em Salvar.",
      },
      {
        titulo: "A sessão expirou",
        onde: "Tela de login e botão Sair da conta no rodapé do menu lateral.",
        texto: "Quando a sessão expirar, o sistema volta para a tela de login: informe E-mail e Senha e clique em Entrar. A sessão dura 24 horas; para sair manualmente antes, clique em Sair da conta no rodapé do menu lateral e confirme em Confirmar saída.",
      },
      {
        titulo: "O saldo não bate",
        onde: "Menu lateral → Estoque (detalhe do produto), Movimentações, Consumo, Desperdício e Balanço físico.",
        texto: "Em Estoque, abra o produto e confira os Lotes; em Movimentações, filtre o Histórico por tipo, usuário e De/Até; em Consumo, veja Consumo do dia; em Desperdício, consulte Histórico geral de desperdício; em Balanço físico, veja o último Balanço. Se a diferença for física, crie e conte um novo Balanço físico antes de ajustar.",
      },
      {
        titulo: "A nota não é lida",
        onde: "Menu lateral → Importar nota fiscal → card Documento da compra.",
        texto: "Envie PDF, XML, JPG ou PNG em Nota fiscal em PDF, XML, JPG ou PNG ou use Fotografar a nota pelo celular, com até 4 MB no total. Ordene as fotos com Antes e Depois, clique em Ler nota fiscal e confira os itens em NF-e antes de confirmar em Confirmar entrada no estoque. Fotos escuras, tortas ou fora de ordem reduzem a leitura.",
      },
      {
        titulo: "A impressão não abre",
        onde: "Telas com botão de imprimir: Entradas/Importar nota fiscal (etiquetas), Consumo (Imprimir lista do dia), Balanço físico (ícone de impressora) e Relatórios e CMV (Exportar relatório).",
        texto: "Permita janelas pop-up para o endereço do EstoQ no navegador. Ao imprimir etiquetas em Imprimir etiqueta ou Imprimir etiquetas desta entrada, use escala de 100% e confira o tamanho do papel na prévia. Para listas e balanços, use a prévia de impressão antes de confirmar.",
      },
      {
        titulo: "A tela parece lenta no primeiro acesso",
        onde: "Qualquer tela após o login, como Visão geral, Estoque ou Relatórios e CMV.",
        texto: "O servidor pode estar iniciando: aguarde alguns segundos e use o botão Atualizar do card ou Tentar novamente na faixa de aviso. Se persistir, confira a conexão e avise o suporte informando a tela, o horário e o que você tentou fazer.",
      },
    ],
    dica: "Antes de abrir um chamado, anote a tela, o horário e o que você tentou fazer. Isso acelera a análise e evita retrabalho.",
    erros: [
      { pergunta: "Esqueci minha senha e sou o único Administrador.", resposta: "Peça à equipe de plataforma do EstoQ a redefinição do acesso do administrador do restaurante. O suporte é estoq.sistema@gmail.com." },
      { pergunta: "O sistema é um PDV?", resposta: "Não. O EstoQ controla estoque, consumo, desperdício e CMV. As vendas não entram automaticamente; o faturamento é informado por dia em Relatórios e CMV." },
    ],
    relacionados: ["usuarios-permissoes", "nota-fiscal", "como-funciona"],
  },
  {
    slug: "plataforma",
    categoria: "acesso",
    titulo: "Painel da plataforma",
    resumo: "Gerencie restaurantes, acessos de administrador e backups completos.",
    perfis: ["PLATAFORMA"],
    palavrasChave: ["plataforma", "restaurante", "admin", "redefinir senha", "backup", "suporte"],
    passos: [
      {
        titulo: "Veja os restaurantes",
        onde: "Menu lateral → Restaurantes → card Cozinhas.",
        texto: "Abra Restaurantes e consulte o card Cozinhas com as colunas Nome, Criada em, Usuários e Situação (Ativa ou Suspensa). Use Atualizar para recarregar a lista; cada linha traz as ações Suspender/Reativar e Redefinir senha.",
      },
      {
        titulo: "Suspenda ou reative uma cozinha",
        onde: "Restaurantes → card Cozinhas → botão Suspender ou Reativar na linha do restaurante.",
        texto: "Clique em Suspender na linha da cozinha para bloquear o acesso de toda a equipe na hora, ou em Reativar para devolver o acesso sem apagar os dados. A situação muda na coluna Situação e o botão passa a mostrar a ação contrária.",
      },
      {
        titulo: "Redefina o acesso do Administrador",
        onde: "Restaurantes → card Cozinhas → botão Redefinir senha (janela Redefinir senha — [restaurante]).",
        texto: "Clique em Redefinir senha na linha do restaurante, preencha Nova senha do administrador e Confirmar senha na janela aberta e clique em Salvar nova senha. A operação altera a senha do administrador na hora, sem mudar os dados da cozinha; avise o responsável.",
      },
      {
        titulo: "Gere um backup",
        onde: "Menu lateral → Backup completo (tela Backup completo da plataforma) → botão Gerar backup agora.",
        texto: "Clique em Gerar backup agora; o arquivo é baixado automaticamente para sua máquina. Em Backups salvos, use Baixar para baixar uma cópia existente. O recurso é exclusivo da plataforma, inclui dados de todos os restaurantes e a cópia deve ser guardada fora do servidor.",
      },
      {
        titulo: "Oriente o suporte",
        onde: "Central de ajuda (botão ? no topo) e Restaurantes → card Cozinhas.",
        texto: "Para dúvidas de operação, oriente a pessoa a abrir a Central de ajuda pelo botão ? no topo. Para problemas de acesso, valide em Restaurantes o nome, a Situação da cozinha e a quantidade de Usuários; se necessário, use Redefinir senha para liberar o administrador.",
      },
    ],
    dica: "O backup manual gera um arquivo para download. Guarde a cópia fora do servidor; a cópia temporária do servidor não substitui esse arquivo.",
    relacionados: ["usuarios-permissoes", "problemas-comuns"],
    acao: { rotulo: "Abrir Plataforma", para: "/plataforma" },
  },
];

export function artigoPorSlug(slug?: string) {
  return ARTIGOS.find((artigo) => artigo.slug === slug);
}

export function categoriaPorId(id: IdCategoria) {
  return CATEGORIAS.find((categoria) => categoria.id === id);
}
