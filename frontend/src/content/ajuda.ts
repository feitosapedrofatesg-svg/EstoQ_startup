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
      { titulo: "A mercadoria chega", texto: "Registre uma entrada manual ou importe a nota fiscal. Quantidade, lote, validade e custo entram no estoque." },
      { titulo: "O estoque é organizado", texto: "O catálogo define categoria, unidade e estoque mínimo. O saldo de cada produto fica disponível para a equipe." },
      { titulo: "A cozinha consome", texto: "Cada retirada é registrada em Consumo. O sistema baixa primeiro o lote que vence antes e também controla embalagens abertas." },
      { titulo: "A perda é separada", texto: "Vencimento, deterioração ou sobra descartada entram em Desperdício, com motivo. Assim a perda não se confunde com o consumo normal." },
      { titulo: "O físico é conferido", texto: "No Balanço físico, a equipe conta o que existe de verdade. O sistema compara com o saldo e registra os ajustes." },
      { titulo: "O período é fechado", texto: "Relatórios e CMV usam compras, consumo, desperdício e faturamento para mostrar o custo da operação." },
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
      { titulo: "Administrador", texto: "1. Confira o catálogo e as unidades. 2. Cadastre a equipe em Usuários. 3. Importe uma nota ou registre uma entrada. 4. Acompanhe consumo e desperdício. 5. Agende o balanço. 6. Informe o faturamento e confira o CMV." },
      { titulo: "Operacional", texto: "1. Consulte o Estoque. 2. Registre entradas e importe notas fiscais. 3. Registre o consumo do dia. 4. Lance perdas em Desperdício. 5. Faça as contagens do Balanço físico." },
      { titulo: "Cozinha", texto: "1. Consulte o Estoque. 2. Registre o consumo dos preparos. 3. Abra embalagens quando necessário. 4. Lance o desperdício. 5. Participe das contagens do balanço." },
      { titulo: "Nutricionista", texto: "1. Use a Visão geral para acompanhar o período. 2. Abra Relatórios e CMV. 3. Informe o faturamento diário. 4. Compare consumo médio, desperdício e meta de CMV." },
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
      { titulo: "Consulte o saldo", texto: "Em Estoque, cada linha mostra produto, categoria, unidade, saldo, valor e situação. Use a busca e os filtros de categoria, unidade e saldo." },
      { titulo: "Leia a situação", texto: "Abaixo do mínimo, embalagem aberta, vencido e próximo do vencimento aparecem com destaque. O filtro de situação separa cada grupo." },
      { titulo: "Confira lote e validade", texto: "Abra o produto para ver os lotes e as validades. O consumo automático usa primeiro o lote válido com vencimento mais próximo." },
      { titulo: "Cadastre no catálogo", texto: "O Administrador cria produtos em Catálogo: nome, categoria, unidade de medida, estoque mínimo e código de barras. Itens sem classificação podem ser ajustados depois." },
      { titulo: "Mantenha a unidade correta", texto: "A unidade do catálogo é a base do saldo. Compras em outra unidade são convertidas na entrada, desde que sejam compatíveis (KG/G ou L/ML)." },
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
      { titulo: "Abra Entradas", texto: "No menu, entre em Entradas e clique em Registrar entrada. O mesmo formulário aparece em Movimentações para o Administrador." },
      { titulo: "Escolha o produto", texto: "Busque pelo nome. A quantidade é informada na unidade do catálogo ou por embalagem, quando a compra vem em fardos e caixas." },
      { titulo: "Informe lote e validade", texto: "O lote do fabricante é o número impresso na embalagem. A validade alimenta os alertas de vencimento e a ordem de consumo." },
      { titulo: "Registre o custo", texto: "Informe o valor total pago. Se a entrada for doação ou produção interna, marque Entrada sem custo." },
      { titulo: "Confirme e etiquete", texto: "Ao confirmar, o saldo sobe na hora. A tela oferece a impressão da etiqueta do lote para identificar o produto na câmara ou na prateleira." },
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
      { titulo: "Envie o documento", texto: "Aceite um PDF/XML ou até dez fotos da mesma nota, na ordem das páginas. O total deve ficar em até 4 MB." },
      { titulo: "Leia a nota", texto: "Clique em Ler nota fiscal. O sistema extrai fornecedor, número, itens, quantidades e valores. Nada é lançado no estoque ainda." },
      { titulo: "Confira os itens", texto: "Revise produto, unidade, fator de conversão, quantidade, validade e custo. Itens não reconhecidos entram em Sem classificação e podem receber uma categoria." },
      { titulo: "Resolva as pendências", texto: "A tela indica o que falta antes de confirmar. Ajuste a categoria geral dos produtos novos ou escolha item por item." },
      { titulo: "Confirme a entrada", texto: "Ao confirmar, produtos, lotes e saldo são atualizados. Reenviar a mesma nota não duplica o estoque." },
      { titulo: "Imprima as etiquetas", texto: "Depois da confirmação, prepare as etiquetas dos itens recebidos para identificar lote e validade." },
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
      { titulo: "Escolha o produto", texto: "Busque pelo nome ou use as categorias. Cada cartão mostra o saldo consumível e a unidade." },
      { titulo: "Informe a quantidade", texto: "Digite, use −/+ ou os atalhos. Preencher a quantidade seleciona o produto; zerar remove da seleção. O filtro Somente selecionados ajuda a revisar." },
      { titulo: "Defina o lote", texto: "Por padrão, o sistema baixa primeiro o lote válido com vencimento mais próximo e, dentro dele, a embalagem aberta antes da fechada. Lote e observação permite escolher outro." },
      { titulo: "Abra embalagens", texto: "Ao abrir um pacote, bolsa ou vasilhame, use Abrir embalagem. O restante fica controlado e é consumido antes da próxima embalagem fechada." },
      { titulo: "Confirme o consumo", texto: "Registrar consumo de X itens abre a conferência. Você pode voltar, imprimir ou confirmar. A impressão antes da confirmação não altera o estoque." },
      { titulo: "Feche o dia", texto: "Em Consumo do dia, o histórico mostra o que foi registrado. Imprimir lista do dia gera a lista consolidada, sem valores financeiros." },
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
      { titulo: "Escolha o item", texto: "Em Desperdício, use a lista de lotes com saldo ou clique em Registrar outra perda para buscar o produto." },
      { titulo: "Escolha o motivo", texto: "Vencimento, deterioração, preparo incorreto, sobra não aproveitada ou outro. O motivo alimenta o relatório de perdas." },
      { titulo: "Informe quantidade e lote", texto: "A baixa sai do lote escolhido. Se o item está vencido, use a lista de lotes vencidos para localizar mais rápido." },
      { titulo: "Confirme o descarte", texto: "Ao confirmar, o saldo cai na hora e o lançamento entra no histórico geral de desperdício." },
      { titulo: "Acompanhe o prejuízo", texto: "O histórico e os relatórios mostram quantidade e valor perdido por motivo e por período." },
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
      { titulo: "Crie o balanço", texto: "Clique em Novo balanço e escolha o escopo. A contagem pode ser feita aos poucos: cada valor confirmado fica salvo." },
      { titulo: "Conte o físico", texto: "Informe a quantidade encontrada na prateleira, câmara ou freezers. Use a unidade do produto e confira antes de salvar." },
      { titulo: "Compare com o sistema", texto: "A tela mostra o saldo do sistema e a diferença. Itens sem contagem ficam pendentes; não são ajustados por adivinhação." },
      { titulo: "Finalize", texto: "A equipe operacional inicia e conta; a confirmação final é do Administrador. Ao confirmar, as diferenças viram ajustes de estoque." },
      { titulo: "Veja a diferença negativa", texto: "Se o físico é menor que o sistema, a diferença entra no Desperdício como diferença negativa de balanço." },
    ],
    dica: "Aceitar saldo do sistema é uma decisão consciente: use quando a contagem não foi feita e você quer manter o saldo atual, não quando há divergência real.",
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
      { titulo: "Escolha o período", texto: "Informe De e Até e clique em Recalcular. O CMV, os blocos de consumo e desperdício e a exportação usam o mesmo intervalo." },
      { titulo: "Informe o faturamento", texto: "Cada dia precisa de um valor. R$ 0 significa dia sem vendas; campo vazio é dia pendente. Administrador e Nutricionista podem salvar." },
      { titulo: "Leia o CMV em reais", texto: "CMV = estoque inicial + compras − estoque final. É quanto custou a mercadoria que passou pela cozinha no período." },
      { titulo: "Leia o percentual", texto: "O percentual é CMV ÷ faturamento do período. Ele permite comparar períodos e cozinhas de tamanhos diferentes." },
      { titulo: "Confira o que compõe o custo", texto: "A tela separa consumo registrado, desperdício, ajustes de balanço e faturamento usado. Use esses números para explicar o resultado, não só o total." },
      { titulo: "Resolva o pendente", texto: "Se faltar faturamento em qualquer dia, o percentual fica pendente. Informe R$ 0 nos dias sem venda para fechar a base." },
      { titulo: "Compare com a meta", texto: "A meta de CMV é um percentual ideal. A tela mostra a diferença em pontos percentuais e destaca se o período ficou acima ou abaixo." },
      { titulo: "Acompanhe mês a mês", texto: "O bloco CMV mês a mês mostra a evolução. Uma compra grande pode distorcer um mês; olhe a tendência antes de concluir." },
      { titulo: "Exporte", texto: "Exporte em PDF para compartilhar, planilha Excel para analisar e CSV para integrar. Escolha o relatório e o formato na janela de exportação." },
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
      { titulo: "CMV do período", texto: "É o retrato financeiro: estoque inicial, compras, estoque final, CMV e faturamento. Comece por ele para saber quanto custou a operação." },
      { titulo: "Faturamento por dia", texto: "É a base do percentual. Feche todos os dias, inclusive os sem venda (R$ 0). O histórico permite corrigir qualquer data." },
      { titulo: "CMV mês a mês", texto: "Mostra a evolução do custo e das compras. Use para separar um mês atípico de uma tendência de alta." },
      { titulo: "Desperdício", texto: "Soma o prejuízo e agrupa por motivo. Serve para atacar a causa: validade, sobra, deterioração ou erro de preparo." },
      { titulo: "Consumo médio", texto: "Mostra o custo médio por dia da semana e a média diária por produto. Ajuda a dimensionar compras e produção." },
      { titulo: "Reposição sugerida", texto: "Cruza saldo, mínimo e consumo médio dos últimos 7 dias para sugerir quanto comprar. A média pode ser automática (histórico) ou manual (sem histórico)." },
      { titulo: "Meta de CMV", texto: "Define o percentual ideal. A meta aparece na comparação do período e no painel; ajuste com base na realidade da operação." },
      { titulo: "Exportar relatórios", texto: "São 11 relatórios em PDF, planilha Excel ou CSV. Estoque, vencimentos, embalagens e reposição usam a posição atual; consumo, desperdício, faturamento e CMV usam o período." },
      { titulo: "Leia em conjunto", texto: "CMV alto com desperdício alto pede uma ação diferente de CMV alto com compras concentradas. Cruze os blocos antes de decidir." },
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
      { titulo: "Todo dia: feche o faturamento", texto: "Informe o total de vendas do dia, mesmo quando for R$ 0. Sem essa base, o percentual do CMV fica pendente." },
      { titulo: "Toda semana: olhe o consumo", texto: "Compare a média diária por produto e por dia da semana. Ajuste porções, produção e compras antes que o desvio vire rotina." },
      { titulo: "Toda semana: ataque o desperdício", texto: "Veja o prejuízo por motivo. Se validade lidera, revise recebimento e giro; se sobra lidera, revise porcionamento e produção." },
      { titulo: "Toda semana: planeje a reposição", texto: "Use a reposição sugerida como ponto de partida. Confirme com a escala, o menu e a sazonalidade antes de comprar." },
      { titulo: "Todo mês: feche o CMV", texto: "Confira estoque inicial, compras e estoque final. O balanço precisa estar concluído antes de comparar o percentual com a meta." },
      { titulo: "Todo mês: compare a meta", texto: "Olhe a diferença em pontos percentuais e a tendência dos últimos meses. Uma oscilação isolada não é diagnóstico." },
      { titulo: "Registre a decisão", texto: "Anote o que mudou (compra, ficha técnica, porção, fornecedor) e acompanhe o efeito no mês seguinte. Isso transforma relatório em aprendizado." },
      { titulo: "Compartilhe", texto: "Exporte em PDF para a reunião ou em planilha para a análise. Use o mesmo período e explique o que cada número significa." },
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
      { titulo: "Administrador", texto: "Configura o restaurante, o catálogo, os usuários e o faturamento. Acessa estoque, entradas, notas, consumo, desperdício, balanço e relatórios." },
      { titulo: "Operacional", texto: "Opera o dia a dia: estoque, entradas, notas fiscais, consumo, desperdício e contagens. Não altera catálogo, usuários, movimentações ou relatórios." },
      { titulo: "Cozinha", texto: "Perfil operacional de cozinha: estoque, consumo, desperdício, balanço e consulta ao catálogo. Não importa notas nem registra entradas." },
      { titulo: "Nutricionista", texto: "Acompanha a Visão geral, os Relatórios e o CMV, incluindo o faturamento diário. Não opera estoque nem consumo." },
      { titulo: "Cadastre a equipe", texto: "O Administrador abre Usuários, clica em Novo usuário e informa nome, e-mail, perfil e senha. O acesso pode ser desativado sem apagar o histórico." },
      { titulo: "Redefina uma senha", texto: "O Administrador edita o usuário e define uma nova senha. Se o próprio Administrador perdeu o acesso, a equipe de plataforma pode redefinir pelo painel." },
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
      { titulo: "Não consigo entrar", texto: "Confira e-mail e senha. Se a conta foi desativada, peça ao Administrador do restaurante para reativar. Se a senha foi esquecida, o Administrador redefine em Usuários." },
      { titulo: "A sessão expirou", texto: "Entre novamente. A sessão dura 24 horas; uma mensagem de sessão inválida apenas pede um novo login." },
      { titulo: "O saldo não bate", texto: "Confira entradas, notas confirmadas, consumo, desperdício e o último balanço. Se a diferença for física, faça uma nova contagem antes de ajustar." },
      { titulo: "A nota não é lida", texto: "Use PDF, XML, JPG ou PNG, até 4 MB no total. Fotos escuras, tortas ou fora de ordem reduzem a leitura. Confira os itens antes de confirmar." },
      { titulo: "A impressão não abre", texto: "Permita janelas pop-up para o endereço do EstoQ. Na impressão de etiquetas, use escala de 100% e confira o tamanho do papel." },
      { titulo: "A tela parece lenta no primeiro acesso", texto: "O servidor pode estar iniciando. Aguarde alguns segundos e tente de novo. Se persistir, confira a conexão e avise o suporte." },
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
      { titulo: "Veja os restaurantes", texto: "O painel lista as cozinhas cadastradas, com situação, data de criação e quantidade de usuários." },
      { titulo: "Suspenda ou reative uma cozinha", texto: "Suspender bloqueia o acesso de toda a equipe na hora. Reativar devolve o acesso sem apagar os dados." },
      { titulo: "Redefina o acesso do Administrador", texto: "Use Redefinir senha quando o responsável perder o acesso. A operação não altera os dados da cozinha." },
      { titulo: "Gere um backup", texto: "Em Backup completo, gere e baixe o dump do banco. O recurso é exclusivo da plataforma e inclui dados de todos os restaurantes." },
      { titulo: "Oriente o suporte", texto: "Para dúvidas de operação, indique a Central de ajuda dentro do sistema. Para problemas de acesso, valide o e-mail e o perfil antes de redefinir." },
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
