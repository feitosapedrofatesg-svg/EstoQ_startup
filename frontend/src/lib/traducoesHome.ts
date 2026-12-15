/**
 * Textos novos da home pública e do simulador de CMV.
 * Mantidos separados porque são conteúdo de apresentação, não de operação.
 */
export const home: Record<string, [string, string]> = {
  "O EstoQ mostra o que entra, o que a cozinha usa e o que sobra. Estoque, validade, consumo, desperdício e CMV na mesma rotina.": [
    "EstoQ shows what comes in, what the kitchen uses and what is left. Stock, expiry, consumption, waste and COGS in one routine.",
    "EstoQ muestra lo que entra, lo que usa la cocina y lo que sobra. Inventario, vencimiento, consumo, desperdicio y CMV en la misma rutina.",
  ],
  "Destaques do EstoQ": ["EstoQ highlights", "Destaques de EstoQ"],
  "Estoque em tempo real": ["Real-time stock", "Inventario en tiempo real"],
  "CMV por período": ["COGS by period", "CMV por período"],
  "PDF, Excel e CSV": ["PDF, Excel and CSV", "PDF, Excel y CSV"],
  "Como funciona": ["How it works", "Cómo funciona"],
  "Da mercadoria ao CMV, sem planilha paralela": [
    "From delivery to COGS, without a side spreadsheet",
    "De la mercadería al CMV, sin planilla paralela",
  ],
  "Cada etapa alimenta a próxima. O que a cozinha registra hoje vira número confiável no fechamento do período.": [
    "Each step feeds the next. What the kitchen records today becomes reliable numbers when the period closes.",
    "Cada etapa alimenta la siguiente. Lo que la cocina registra hoy se convierte en números confiables al cerrar el período.",
  ],
  "A mercadoria chega": ["Goods arrive", "Llega la mercadería"],
  "Importe a nota fiscal ou registre uma entrada manual. Lote, validade e custo entram no estoque.": [
    "Import the invoice or record a manual receipt. Batch, expiry and cost go into stock.",
    "Importe la factura o registre una entrada manual. Lote, vencimiento y costo entran al inventario.",
  ],
  "O estoque fica organizado": ["Stock stays organized", "El inventario queda organizado"],
  "Cada produto tem categoria, unidade, mínimo e saldo. A equipe consulta o mesmo número.": [
    "Every product has a category, unit, minimum and balance. The team checks the same number.",
    "Cada producto tiene categoría, unidad, mínimo y saldo. El equipo consulta el mismo número.",
  ],
  "A cozinha dá baixa": ["The kitchen withdraws", "La cocina da de baja"],
  "O consumo sai do lote que vence primeiro. Embalagens abertas também ficam controladas.": [
    "Consumption comes from the batch that expires first. Open packages are controlled too.",
    "El consumo sale del lote que vence primero. Los envases abiertos también quedan controlados.",
  ],
  "A perda fica separada": ["Waste stays separate", "La pérdida queda separada"],
  "Vencimento, sobra ou deterioração entram com motivo. A perda não se confunde com o consumo.": [
    "Expiry, leftovers or spoilage are recorded with a reason. Waste is not confused with consumption.",
    "Vencimiento, sobras o deterioro se registran con motivo. La pérdida no se confunde con el consumo.",
  ],
  "O físico é conferido": ["The physical count is checked", "Se verifica el físico"],
  "A equipe conta o estoque real. O sistema compara com o saldo e registra a diferença.": [
    "The team counts actual stock. The system compares it with the balance and records the difference.",
    "El equipo cuenta el inventario real. El sistema lo compara con el saldo y registra la diferencia.",
  ],
  "O período é fechado": ["The period is closed", "Se cierra el período"],
  "Compras, consumo, desperdício e faturamento viram CMV, percentual e meta no mesmo relatório.": [
    "Purchases, consumption, waste and revenue become COGS, percentage and target in the same report.",
    "Compras, consumo, desperdicio y facturación se convierten en CMV, porcentaje y meta en el mismo informe.",
  ],
  "Cada pessoa vê o que precisa": ["Everyone sees what they need", "Cada persona ve lo que necesita"],
  "Configura a cozinha, acompanha o CMV e fecha o período.": [
    "Sets up the kitchen, follows COGS and closes the period.",
    "Configura la cocina, sigue el CMV y cierra el período.",
  ],
  "Registra entradas, notas, consumo, perdas e contagens.": [
    "Records receipts, invoices, consumption, waste and counts.",
    "Registra entradas, facturas, consumo, pérdidas y conteos.",
  ],
  "Dá baixa no consumo, lança desperdício e participa do balanço.": [
    "Withdraws consumption, records waste and joins the count.",
    "Da de baja el consumo, registra desperdicio y participa del inventario.",
  ],
  "Analisa relatórios, informa faturamento e acompanha a meta.": [
    "Reviews reports, enters revenue and follows the target.",
    "Analiza informes, informa facturación y sigue la meta.",
  ],
  "Relatórios que viram decisão: o custo real da cozinha, o faturamento do período e o caminho para reduzir o CMV sem achismo.": [
    "Reports that drive decisions: the real cost of the kitchen, period revenue and the path to lower COGS without guesswork.",
    "Informes que impulsan decisiones: el costo real de la cocina, la facturación del período y el camino para reducir el CMV sin suposiciones.",
  ],
  "CMV = estoque inicial + compras − estoque final": [
    "COGS = opening stock + purchases − closing stock",
    "CMV = inventario inicial + compras − inventario final",
  ],
  "Percentual = CMV ÷ faturamento do período": [
    "Percentage = COGS ÷ period revenue",
    "Porcentaje = CMV ÷ facturación del período",
  ],
  "CMV do período": ["COGS for the period", "CMV del período"],
  "Estoque inicial, compras, estoque final, CMV e faturamento no mesmo quadro.": [
    "Opening stock, purchases, closing stock, COGS and revenue in one view.",
    "Inventario inicial, compras, inventario final, CMV y facturación en la misma vista.",
  ],
  "Mostra quanto custou a mercadoria que passou pela cozinha.": [
    "Shows what the goods that went through the kitchen cost.",
    "Muestra cuánto costó la mercadería que pasó por la cocina.",
  ],
  "Faturamento diário": ["Daily revenue", "Facturación diaria"],
  "Cada dia recebe um valor. R$ 0 significa dia sem venda; vazio fica pendente.": [
    "Each day gets a value. R$ 0 means no sales; blank means pending.",
    "Cada día recibe un valor. R$ 0 significa día sin ventas; vacío queda pendiente.",
  ],
  "É a base do percentual de CMV.": [
    "It is the basis of the COGS percentage.",
    "Es la base del porcentaje de CMV.",
  ],
  "CMV mês a mês": ["COGS month by month", "CMV mes a mes"],
  "Evolução do custo e das compras ao longo dos meses.": [
    "Cost and purchases evolve over the months.",
    "Evolución del costo y las compras a lo largo de los meses.",
  ],
  "Separa um mês atípico de uma tendência.": [
    "Separates an unusual month from a trend.",
    "Separa un mes atípico de una tendencia.",
  ],
  "Desperdício por motivo": ["Waste by reason", "Desperdicio por motivo"],
  "Prejuízo agrupado por validade, sobra, deterioração ou preparo.": [
    "Loss grouped by expiry, leftovers, spoilage or preparation.",
    "Pérdida agrupada por vencimiento, sobra, deterioro o preparación.",
  ],
  "Mostra onde agir para reduzir a perda.": [
    "Shows where to act to reduce loss.",
    "Muestra dónde actuar para reducir la pérdida.",
  ],
  "Consumo médio": ["Average consumption", "Consumo promedio"],
  "Custo médio por dia da semana e média diária por produto.": [
    "Average cost by weekday and daily average by product.",
    "Costo promedio por día de la semana y promedio diario por producto.",
  ],
  "Ajuda a dimensionar compras e produção.": [
    "Helps size purchases and production.",
    "Ayuda a dimensionar compras y producción.",
  ],
  "Reposição sugerida": ["Suggested restock", "Reposición sugerida"],
  "Cruza saldo, mínimo e consumo dos últimos 7 dias.": [
    "Crosses balance, minimum and consumption from the last 7 days.",
    "Cruza saldo, mínimo y consumo de los últimos 7 días.",
  ],
  "Sugere quanto comprar sem planilha.": [
    "Suggests how much to buy without a spreadsheet.",
    "Sugiere cuánto comprar sin planilla.",
  ],
  "Define o percentual ideal e compara com o período.": [
    "Sets the ideal percentage and compares it with the period.",
    "Define el porcentaje ideal y lo compara con el período.",
  ],
  "Mostra em pontos percentuais o quanto falta.": [
    "Shows the gap in percentage points.",
    "Muestra en puntos porcentuales cuánto falta.",
  ],
  "Exportação": ["Export", "Exportación"],
  "PDF para compartilhar, Excel para analisar e CSV para integrar.": [
    "PDF to share, Excel to analyze and CSV to integrate.",
    "PDF para compartir, Excel para analizar y CSV para integrar.",
  ],
  "Leva o fechamento para a reunião.": [
    "Takes the close to the meeting.",
    "Lleva el cierre a la reunión.",
  ],
  "Decisão:": ["Decision:", "Decisión:"],
  "A rotina que faz o número virar ação": [
    "The routine that turns numbers into action",
    "La rutina que convierte el número en acción",
  ],
  "Todo dia": ["Every day", "Todos los días"],
  "Feche o faturamento e registre consumo e perdas. R$ 0 também é informação.": [
    "Close revenue and record consumption and losses. R$ 0 is information too.",
    "Cierre la facturación y registre consumo y pérdidas. R$ 0 también es información.",
  ],
  "Toda semana": ["Every week", "Todas las semanas"],
  "Olhe consumo médio, desperdício por motivo e reposição sugerida.": [
    "Review average consumption, waste by reason and suggested restock.",
    "Revise consumo promedio, desperdicio por motivo y reposición sugerida.",
  ],
  "Todo mês": ["Every month", "Todos los meses"],
  "Faça o balanço, feche o CMV, compare com a meta e registre a decisão.": [
    "Run the physical count, close COGS, compare with the target and record the decision.",
    "Haga el inventario, cierre el CMV, compare con la meta y registre la decisión.",
  ],
  "Simular o CMV": ["Simulate COGS", "Simular el CMV"],
  "Antes de começar": ["Before you start", "Antes de empezar"],
  "Dúvidas de quem está na cozinha": ["Questions from the kitchen", "Dudas de quien está en la cocina"],
  "Respostas curtas sobre estoque, consumo, CMV e a rotina do restaurante.": [
    "Short answers about stock, consumption, COGS and the restaurant routine.",
    "Respuestas breves sobre inventario, consumo, CMV y la rutina del restaurante.",
  ],
  "O EstoQ é um PDV?": ["Is EstoQ a POS?", "¿EstoQ es un POS?"],
  "Não. Ele controla estoque, consumo, desperdício e CMV. O faturamento é informado por dia em Relatórios e CMV.": [
    "No. It controls stock, consumption, waste and COGS. Revenue is entered daily in Reports and COGS.",
    "No. Controla inventario, consumo, desperdicio y CMV. La facturación se informa por día en Informes y CMV.",
  ],
  "Consumo e desperdício são a mesma coisa?": [
    "Are consumption and waste the same thing?",
    "¿Consumo y desperdicio son lo mismo?",
  ],
  "Não. Consumo virou preparo; desperdício foi perdido, venceu ou foi descartado. Separar os dois mostra o custo real.": [
    "No. Consumption became preparation; waste was lost, expired or discarded. Keeping them apart shows the real cost.",
    "No. El consumo se convirtió en preparación; el desperdicio se perdió, venció o se descartó. Separarlos muestra el costo real.",
  ],
  "Por que o percentual de CMV fica pendente?": [
    "Why is the COGS percentage pending?",
    "¿Por qué el porcentaje de CMV queda pendiente?",
  ],
  "Falta faturamento em pelo menos um dia do período. Informe R$ 0 nos dias sem venda para fechar a base.": [
    "Revenue is missing for at least one day in the period. Enter R$ 0 on days without sales to complete the basis.",
    "Falta facturación en al menos un día del período. Informe R$ 0 en los días sin ventas para cerrar la base.",
  ],
  "O saldo do sistema é igual ao da geladeira?": [
    "Does the system balance match the fridge?",
    "¿El saldo del sistema coincide con la heladera?",
  ],
  "Só depois de uma contagem. O Balanço físico confirma o que existe e corrige a diferença com histórico.": [
    "Only after a count. The physical count confirms what exists and corrects the difference with a history.",
    "Solo después de un conteo. El inventario físico confirma lo que existe y corrige la diferencia con historial.",
  ],
  "Preciso manter uma planilha paralela?": [
    "Do I need a side spreadsheet?",
    "¿Necesito mantener una planilla paralela?",
  ],
  "Não. Estoque, consumo, desperdício, relatórios e exportação ficam no mesmo lugar.": [
    "No. Stock, consumption, waste, reports and export are in one place.",
    "No. Inventario, consumo, desperdicio, informes y exportación están en el mismo lugar.",
  ],
  "Como entram as notas fiscais?": ["How do invoices come in?", "¿Cómo entran las facturas?"],
  "PDF, XML ou até dez fotos. O sistema lê, você confere os itens e só então o estoque muda.": [
    "PDF, XML or up to ten photos. The system reads it, you review the items and only then does stock change.",
    "PDF, XML o hasta diez fotos. El sistema lee, usted revisa los artículos y recién entonces cambia el inventario.",
  ],
  "A importação pode duplicar o estoque?": [
    "Can importing duplicate stock?",
    "¿La importación puede duplicar el inventario?",
  ],
  "Não. Reenviar a mesma nota não duplica a entrada; a conferência humana continua obrigatória.": [
    "No. Re-sending the same invoice does not duplicate the receipt; human review is still required.",
    "No. Reenviar la misma factura no duplica la entrada; la revisión humana sigue siendo obligatoria.",
  ],
  "O que chegou vira estoque": ["What arrived becomes stock", "Lo que llegó se vuelve inventario"],
  "A entrada por nota ou direta carrega quantidade, fornecedor, lote e validade.": [
    "Receipts by invoice or directly carry quantity, supplier, batch and expiry.",
    "La entrada por factura o directa carga cantidad, proveedor, lote y vencimiento.",
  ],
  "A cozinha registra o que usa": ["The kitchen records what it uses", "La cocina registra lo que usa"],
  "Consumo e desperdício entram na hora, por quem está operando o serviço.": [
    "Consumption and waste are entered on the spot by the person running the service.",
    "Consumo y desperdicio se registran en el momento, por quien está operando el servicio.",
  ],
  "O que vence sai antes": ["What expires leaves first", "Lo que vence sale primero"],
  "Saldo e validade acompanham o que está guardado, sem planilha lateral.": [
    "Balance and expiry follow what is stored, without a side spreadsheet.",
    "Saldo y vencimiento acompañan lo que está guardado, sin planilla lateral.",
  ],
  "Crie sua conta e comece pelo catálogo. O primeiro balanço mostra o tamanho da oportunidade.": [
    "Create your account and start with the catalog. The first count shows the size of the opportunity.",
    "Cree su cuenta y empiece por el catálogo. El primer inventario muestra el tamaño de la oportunidad.",
  ],
  "Revise os valores": ["Review the values", "Revise los valores"],
  "Dentro da meta": ["Within target", "Dentro de la meta"],
  "Acima da meta": ["Above target", "Por encima de la meta"],
  "As saídas superam o estoque disponível. Ajuste as entradas ou reduza consumo e desperdício.": [
    "Outflows exceed available stock. Adjust receipts or reduce consumption and waste.",
    "Las salidas superan el inventario disponible. Ajuste las entradas o reduzca consumo y desperdicio.",
  ],
  "Informe um faturamento maior que zero para calcular o percentual.": [
    "Enter revenue greater than zero to calculate the percentage.",
    "Informe una facturación mayor que cero para calcular el porcentaje.",
  ],
  "O CMV está {0} pontos percentuais abaixo da meta. Com {1} de faturamento, cada ponto de CMV vale {2} por mês.": [
    "COGS is {0} percentage points below target. With {1} in revenue, each COGS point is worth {2} per month.",
    "El CMV está {0} puntos porcentuales por debajo de la meta. Con {1} de facturación, cada punto de CMV vale {2} por mes.",
  ],
  "O CMV está {0} pontos percentuais acima da meta. O desperdício representa {1} do CMV; revise compras e perdas antes de cortar o menu.": [
    "COGS is {0} percentage points above target. Waste represents {1} of COGS; review purchases and losses before cutting the menu.",
    "El CMV está {0} puntos porcentuales por encima de la meta. El desperdicio representa {1} del CMV; revise compras y pérdidas antes de recortar el menú.",
  ],
  "Exemplo interativo": ["Interactive example", "Ejemplo interactivo"],
  "Veja o CMV funcionando": ["See COGS in action", "Vea el CMV funcionando"],
  "Mova os valores de entrada, consumo, desperdício e faturamento. O painel recalcula na hora, como no app. Cada ponto percentual que você reduz equivale a aproximadamente 1% do faturamento do mês.": [
    "Move the receipt, consumption, waste and revenue values. The panel recalculates instantly, like the app. Each percentage point you reduce is worth approximately 1% of monthly revenue.",
    "Mueva los valores de entrada, consumo, desperdicio y facturación. El panel recalcula al instante, como en la app. Cada punto porcentual que reduce equivale a aproximadamente 1% de la facturación mensual.",
  ],
  "Ajuste os valores": ["Adjust the values", "Ajuste los valores"],
  "Arraste os controles": ["Drag the controls", "Arrastre los controles"],
  "Valores da simulação": ["Simulation values", "Valores de la simulación"],
  "Estoque inicial": ["Opening stock", "Inventario inicial"],
  "O que já estava na cozinha no começo do período.": [
    "What was already in the kitchen at the start of the period.",
    "Lo que ya estaba en la cocina al comienzo del período.",
  ],
  "Entradas no período": ["Receipts in the period", "Entradas del período"],
  "Compras e recebimentos que aumentaram o estoque.": [
    "Purchases and receipts that increased stock.",
    "Compras y recepciones que aumentaron el inventario.",
  ],
  "Consumo no período": ["Consumption in the period", "Consumo del período"],
  "Mercadoria que virou preparo e venda.": [
    "Goods that became preparation and sales.",
    "Mercadería que se convirtió en preparación y venta.",
  ],
  "Desperdício no período": ["Waste in the period", "Desperdicio del período"],
  "Perda por validade, sobra, deterioração ou preparo.": [
    "Loss from expiry, leftovers, spoilage or preparation.",
    "Pérdida por vencimiento, sobra, deterioro o preparación.",
  ],
  "Faturamento mensal": ["Monthly revenue", "Facturación mensual"],
  "Total de vendas do período. É a base do percentual.": [
    "Total sales in the period. It is the basis of the percentage.",
    "Total de ventas del período. Es la base del porcentaje.",
  ],
  "Restaurar exemplo": ["Restore example", "Restaurar ejemplo"],
  "Simulação com dados de exemplo": ["Simulation with sample data", "Simulación con datos de ejemplo"],
  "de {0} faturados": ["of {0} in revenue", "de {0} facturados"],
  "Sobre o faturamento": ["Over revenue", "Sobre la facturación"],
  "Consumo registrado": ["Recorded consumption", "Consumo registrado"],
  "Estoque final": ["Closing stock", "Inventario final"],
  "Faturamento usado": ["Revenue used", "Facturación usada"],
  "1 ponto de CMV": ["1 COGS point", "1 punto de CMV"],
  "Desperdício sobre o CMV": ["Waste over COGS", "Desperdicio sobre el CMV"],
  "Composição do CMV: {0} de consumo e {1} de desperdício.": [
    "COGS composition: {0} consumption and {1} waste.",
    "Composición del CMV: {0} de consumo y {1} de desperdicio.",
  ],
  "Simulação simplificada. No EstoQ, o CMV usa estoque inicial, compras e estoque final; o faturamento é informado dia a dia.": [
    "Simplified simulation. In EstoQ, COGS uses opening stock, purchases and closing stock; revenue is entered day by day.",
    "Simulación simplificada. En EstoQ, el CMV usa inventario inicial, compras e inventario final; la facturación se informa día a día.",
  ],
};
