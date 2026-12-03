# 5. Acessibilidade

> Requisito de IHC: **Acessibilidade**
> Referência: W3C. *Web Content Accessibility Guidelines (WCAG) 2.2*, nível **AA**; Lei Brasileira de Inclusão (Lei nº 13.146/2015, art. 63) e eMAG (Modelo de Acessibilidade em Governo Eletrônico), usado como guia de boas práticas.

## 5.1 Público considerado

| Situação | Exemplo no restaurante | O que o sistema faz |
|---|---|---|
| Baixa visão / daltonismo | Funcionário com dificuldade para distinguir verde e vermelho | Contraste AA; cor nunca é a única informação (sempre há texto: "Disponível", "Sem saldo", "Vencido") |
| Limitação motora temporária ou situacional | Mão molhada, com luva ou ocupada | Botões grandes (mín. 44 px no toque), atalhos de quantidade, sem digitação no consumo |
| Usuário de teclado ou leitor de tela | Administrador com deficiência visual | Rótulos em todos os campos, nomes acessíveis em botões de ícone, foco visível, janelas com foco preso e tecla Esc |
| Sensibilidade a movimento | Pessoa com enxaqueca ou vestibulopatia | Animações e vídeo desligados com `prefers-reduced-motion` |
| Outro idioma | Funcionário estrangeiro | Interface em português, inglês e espanhol |

## 5.2 Checklist WCAG 2.2 AA

| Princípio | Critério WCAG | Situação | Evidência no EstoQ |
|---|---|:-:|---|
| **Perceptível** | 1.1.1 Conteúdo não textual | ✅ | Logotipo com `alt` descritivo; ícones decorativos acompanhados de texto; 68 `aria-label` em botões de ícone (ex.: "Aumentar Arroz", "Fechar janela", "Mostrar senha") |
| | 1.3.1 Informações e relações | ✅ | Campos com `<label>` associado (`htmlFor`); tabelas com cabeçalhos; tabelas que viram cartões no celular mantêm o rótulo de cada célula |
| | 1.4.1 Uso de cor | ✅ | Estados com texto e cor ("Sem saldo", "Vencido", "Já baixado"); prejuízo em vermelho **e** com "R$" |
| | 1.4.3 Contraste mínimo (AA) | ✅ | Teste automatizado `tema-nutrigo.spec.ts` → "cores de texto, botões e estados mantêm contraste AA"; paleta documentada com as razões de contraste em `documentacao/TEMA_NUTRIGO.md` |
| | 1.4.4 Redimensionar texto / 1.4.10 Reflow | ✅ | Layout sem rolagem horizontal de 320 px a 1440 px, verificado em `responsividade.spec.ts`; zoom do navegador não é bloqueado |
| | 1.4.11 Contraste de elementos não textuais | ✅ | Bordas de campos com cor reforçada (`#757D83`) para contraste com o fundo |
| **Operável** | 2.1.1 Teclado | ✅ | Todos os controles são `<button>`, `<a>` ou campos nativos; a busca com lista (SearchSelect) funciona por setas e Enter |
| | 2.1.2 Sem armadilha de teclado | ✅ | Janelas prendem o foco enquanto abertas e o devolvem ao fechar; Esc fecha |
| | 2.3.3 Animação por interação | ✅ | `prefers-reduced-motion` desliga animações, transições e o vídeo do login |
| | 2.4.1 Saltar blocos | ⚠️ Parcial | Área autenticada usa `<main>`; **login e cadastro passam a usar `<main>` com a CR-009**. Ainda não há link "Pular para o conteúdo" |
| | 2.4.3 Ordem do foco | ✅ | A ordem segue a leitura visual; janelas recebem o foco no primeiro campo |
| | 2.4.6 Cabeçalhos e rótulos | ⚠️ Parcial | Um `<h1>` por tela, com subtítulo explicativo. A tela de acesso negado não tem cabeçalho (P10 da [avaliação heurística](04-avaliacao-heuristica-nielsen.md)) |
| | 2.4.7 Foco visível | ✅ | Estilo `:focus-visible` global e nos cartões clicáveis |
| | 2.5.8 Tamanho do alvo (mínimo) | ✅ | Em telas de toque, botões pequenos sobem para 44 px de altura (`acessibilidade.css`) |
| **Compreensível** | 3.1.1 Idioma da página | ✅ | `<html lang="pt-BR">` (conferido no site publicado) |
| | 3.2.3 Navegação consistente | ✅ | Menu lateral igual em todas as telas do mesmo perfil |
| | 3.3.1 Identificação de erros | ✅ | Mensagens de erro em texto, com `role="alert"`, perto do formulário |
| | 3.3.2 Rótulos ou instruções | ✅ | Campos obrigatórios marcados com "*"; dicas como "Ao menos 8 caracteres." |
| | 3.3.4 Prevenção de erros (dados financeiros) | ✅ | Conferência antes de gravar consumo, confirmação de nota fiscal e de balanço |
| **Robusto** | 4.1.2 Nome, função, valor | ⚠️ → ✅ | Botões "OK" da contagem sem nome único; **corrigido pela CR-009** ("Confirmar item &lt;produto&gt;") |
| | 4.1.3 Mensagens de status | ✅ | Saldo e avisos com `role="status"`; erros com `role="alert"` |

## 5.3 Correções propostas neste ciclo (CR-009)

| Problema | Antes | Depois |
|---|---|---|
| Botões de confirmação da contagem do balanço | Todos com o nome "OK" | Nome acessível "Confirmar item Arroz", "Confirmar item Feijão"... |
| Login e cadastro sem região principal | `<div class="login__panel">` | `<main class="login__panel">` (mesmo visual) |

Em 03/12/2026, as duas correções foram verificadas em uma cópia isolada, com 26 testes aprovados, incluindo as verificações da região principal de login e cadastro. A homologação avaliada em `d2145ec` ainda não continha o patch. Na revisão de Lucas, também em 03/12/2026, a homologação com a CR-009 mostrou uma região principal em `/login` e `/registro`, e o pacote publicado aplica o nome "Confirmar item &lt;produto&gt;" aos botões da contagem.

## 5.4 Pendências e próximos passos

1. Incluir o link "Pular para o conteúdo" no topo da área autenticada (critério 2.4.1).
2. Fazer um teste manual com leitor de tela (NVDA no Windows ou TalkBack no tablet) nas tarefas T1 e T4.
3. Rodar o Lighthouse (aba Acessibilidade do Chrome) nas cinco telas principais e anexar as notas à entrega.
4. Usar um cabeçalho na tela de acesso negado (critério 2.4.6, P10).
