---
name: Festejo
description: Planejador de festas que devolve um plano pronto (compras, orçamento, decoração, fornecedores e checklist) a partir de quatro perguntas.
colors:
  marinho-meia-noite: "#0f1b3d"
  marinho-profundo: "#1b2a55"
  marinho-nevoa: "#e7eaf2"
  marinho-brisa: "#f4f6fa"
  dourado-champanhe: "#c9a227"
  dourado-luz: "#e3c766"
  branco: "#ffffff"
  preto-noite: "#0b0b0c"
  cinza-grafite: "#3a3d47"
  cinza-medio: "#5d6170"
  cinza-borda: "#c9cdd8"
  cinza-linha: "#dfe2ea"
  erro: "#b3261e"
  erro-fundo: "#fdecea"
  erro-sobre-escuro: "#ffc9c0"
  sucesso: "#1e6b3a"
  sucesso-fundo: "#e9f4ed"
typography:
  display:
    fontFamily: "Bricolage Grotesque Variable, Bricolage Grotesque, system-ui, sans-serif"
    fontSize: "clamp(2.5rem, 1.6rem + 3.6vw, 4.5rem)"
    fontWeight: 800
    lineHeight: 1
    letterSpacing: "-0.02em"
  headline:
    fontFamily: "Bricolage Grotesque Variable, Bricolage Grotesque, system-ui, sans-serif"
    fontSize: "clamp(2rem, 1.5rem + 2.2vw, 3.25rem)"
    fontWeight: 800
    lineHeight: 1.05
    letterSpacing: "-0.02em"
  title:
    fontFamily: "Bricolage Grotesque Variable, Bricolage Grotesque, system-ui, sans-serif"
    fontSize: "clamp(1.1875rem, 1.1rem + 0.4vw, 1.375rem)"
    fontWeight: 800
    lineHeight: 1.05
    letterSpacing: "-0.02em"
  body:
    fontFamily: "Figtree, system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: "1.0625rem"
    fontWeight: 400
    lineHeight: 1.6
  body-sm:
    fontFamily: "Figtree, system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: "0.9375rem"
    fontWeight: 400
    lineHeight: 1.6
  label:
    fontFamily: "Figtree, system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: "0.8125rem"
    fontWeight: 600
    letterSpacing: "0.12em"
  numero:
    fontFamily: "Figtree, system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: "1.0625rem"
    fontWeight: 600
    fontFeature: "'tnum' 1"
rounded:
  sm: "8px"
  md: "14px"
  lg: "22px"
  pilula: "999px"
spacing:
  "1": "4px"
  "2": "8px"
  "3": "12px"
  "4": "16px"
  "5": "24px"
  "6": "32px"
  "7": "48px"
  "8": "clamp(3.5rem, 2.5rem + 4vw, 6rem)"
components:
  button-primary:
    backgroundColor: "{colors.dourado-champanhe}"
    textColor: "{colors.preto-noite}"
    rounded: "{rounded.pilula}"
    padding: "0 24px"
    height: "48px"
  button-primary-hover:
    backgroundColor: "{colors.dourado-luz}"
    textColor: "{colors.preto-noite}"
  button-escuro:
    backgroundColor: "{colors.marinho-meia-noite}"
    textColor: "{colors.branco}"
    rounded: "{rounded.pilula}"
    padding: "0 24px"
    height: "48px"
  button-escuro-hover:
    backgroundColor: "{colors.marinho-profundo}"
  button-contorno:
    backgroundColor: "transparent"
    textColor: "{colors.marinho-meia-noite}"
    rounded: "{rounded.pilula}"
    padding: "0 24px"
    height: "48px"
  button-contorno-hover:
    backgroundColor: "{colors.marinho-brisa}"
  button-pequeno:
    rounded: "{rounded.pilula}"
    padding: "0 16px"
    height: "44px"
    typography: "{typography.body-sm}"
  button-perigo:
    backgroundColor: "{colors.erro}"
    textColor: "{colors.branco}"
    rounded: "{rounded.pilula}"
    height: "48px"
  input:
    backgroundColor: "{colors.branco}"
    textColor: "{colors.preto-noite}"
    rounded: "{rounded.sm}"
    padding: "0 16px"
    height: "48px"
  card:
    backgroundColor: "{colors.branco}"
    rounded: "{rounded.md}"
    padding: "24px"
  card-dados:
    backgroundColor: "{colors.marinho-meia-noite}"
    textColor: "{colors.branco}"
    rounded: "{rounded.lg}"
    padding: "32px"
  selo:
    backgroundColor: "{colors.marinho-nevoa}"
    textColor: "{colors.marinho-meia-noite}"
    rounded: "{rounded.pilula}"
    padding: "2px 12px"
    typography: "{typography.label}"
  chip:
    backgroundColor: "{colors.marinho-brisa}"
    textColor: "{colors.marinho-meia-noite}"
    rounded: "{rounded.pilula}"
    padding: "0 16px"
    height: "44px"
  aviso:
    backgroundColor: "{colors.marinho-brisa}"
    textColor: "{colors.cinza-grafite}"
    rounded: "{rounded.sm}"
    padding: "12px 16px"
  aviso-erro:
    backgroundColor: "{colors.erro-fundo}"
    textColor: "{colors.erro}"
    rounded: "{rounded.sm}"
    padding: "12px 16px"
---

# Design System: Festejo

## Overview

**Creative North Star: "O Anfitrião Organizado"**

O Festejo tem a calma de quem já está com tudo sob controle na véspera da festa. A página é de um branco limpo, com barras e cartões de dados em Marinho Meia-Noite. O Dourado Champanhe aparece só onde há celebração ou ação: no botão principal, no total em reais, nos números que sobem contando e nas faíscas. O resultado é o padrão de sites de festa executado com capricho, sem metáfora de objeto. A régua de acabamento é a de Partiful, Paperless Post e Linear.

A densidade muda com o modo da página. O início persuade: título grande em três linhas, muito respiro e uma prova que calcula ao vivo no lugar de uma foto genérica de festa. O passo a passo, o painel do plano e "Meus planos" são ferramenta: tabelas com números tabulares, cartões de resumo, faixas de atalho e um checklist marcável. Nas duas o vocabulário é o mesmo, com pílulas sólidas, cartões macios e títulos pesados em Bricolage.

O movimento serve à compreensão. O título entra palavra por palavra, os números contam até o valor final, o marcador do passo a passo desliza entre as etapas, as seções do início sobem ao entrar na tela e saem faíscas douradas nas ações de conclusão. Nada se mexe sem motivo, e nenhum conteúdo depende da animação para aparecer.

**Key Characteristics:**
- Branco dominante, Marinho Meia-Noite em barras e cartões de dados, dourado raro e sempre sobre fundo escuro ou como fundo de botão.
- Títulos em Bricolage Grotesque 800 com tracking negativo; texto em Figtree; números sempre tabulares.
- Botões em pílula com 48 px de altura (44 px nos pequenos), alvos de toque de 44 px no mínimo.
- Cartões brancos com sombra em duas camadas; o cartão de dados é marinho.
- Movimento com propósito: SplitText, contagem, trilha deslizante, revelação por rolagem e faíscas.

## Colors

A paleta da Ana em quatro cores (branco, marinho, dourado e preto), com apoios tonais do marinho e cinzas frios para texto secundário e bordas.

### Primary
- **Marinho Meia-Noite** (#0f1b3d): a cor de estrutura. Cabeçalho, títulos, links, contorno dos botões secundários, cartão da prévia ao vivo, topo do painel do plano, cartão de dicas quando o orçamento aperta, preenchimento das barras de orçamento e de progresso, e o anel de foco sobre fundo claro. É também a cor de destaque em fundo claro (números dos passos, ícones de apoio).
- **Marinho Profundo** (#1b2a55): hover dos botões escuros.

### Secondary
- **Dourado Champanhe** (#c9a227): a cor de festa. Fundo do botão principal e do cartão "Custo estimado" (sempre com texto Preto Noite), total em reais sobre o marinho, logo, marcador de etapa concluída, marcadores da lista de dicas no cartão marinho e faíscas.
- **Dourado Luz** (#e3c766): hover do botão principal, rótulos e selos dentro de áreas marinho.

### Neutral
- **Branco** (#ffffff): fundo da página e dos cartões.
- **Marinho Brisa** (#f4f6fa): fundo das seções alternadas, dos avisos, dos atalhos e da trilha do passo a passo.
- **Marinho Névoa** (#e7eaf2): divisórias e trilhos suaves.
- **Preto Noite** (#0b0b0c): texto principal, texto do botão dourado, faixa da chamada final e rodapé.
- **Cinza Grafite** (#3a3d47): subtítulos, texto de apoio e as datas do checklist.
- **Cinza Médio** (#5d6170): ajuda de campo, contadores e metadados (6,1:1 sobre branco).
- **Cinza Borda** (#c9cdd8) e **Cinza Linha** (#dfe2ea): bordas de campos e cartões, linhas de tabela.
- **Erro** (#b3261e) sobre **Erro Fundo** (#fdecea): validação e falhas de serviço. **Erro sobre Escuro** (#ffc9c0): mensagem e borda de erro dentro da prévia marinho.
- **Sucesso** (#1e6b3a) sobre **Sucesso Fundo** (#e9f4ed): orçamento que cabe e confirmações.

### Named Rules
**A Regra do Dourado no Escuro.** O Dourado Champanhe nunca vai sobre fundo claro, nem como texto (contraste de 2,3:1) nem como preenchimento de barra ou borda. Ele vive sobre o marinho ou o preto (7,0:1), ou como fundo de botão e do cartão de custo com texto preto (8,0:1). Quando o destaque precisa estar em fundo claro, ele é marinho. Não existe dourado escurecido no sistema: fica oliva.

**A Regra do Dourado Raro.** O dourado marca celebração ou ação: a ação principal, o total e a conclusão. Se uma tela tem dourado em mais de três lugares, algum deles deveria ser marinho.

## Typography

**Display Font:** Bricolage Grotesque Variable, com eixo óptico (fallback system-ui)
**Body Font:** Figtree 400 e 600 (fallback system-ui, -apple-system, Segoe UI)

**Character:** a Bricolage, pesada e com o eixo óptico, dá a voz de festa: confiante, levemente excêntrica, com os acentos do português bem desenhados. A Figtree é neutra e redonda e carrega tabelas, campos e textos longos sem cansar.

### Hierarchy
- **Display** (800; clamp de 2,5 a 4,5 rem; altura de linha 1): só o h1 do início, dividido em palavras pelo SplitText.
- **Headline** (800; clamp de 2 a 3,25 rem; 1,05): títulos de seção e o total da prévia.
- **Title** (800; clamp de 1,19 a 1,375 rem; 1,05): títulos de cartão, de grupo e do painel.
- **Body** (400; 1,0625 rem; 1,6): texto corrido, campos e botões. Medida máxima de cerca de 32 rem no subtítulo do herói e de 44 rem nos cabeçalhos de seção.
- **Body small** (400 ou 600; 0,9375 rem; 1,6): ajuda, avisos, tabelas e botões pequenos.
- **Label** (600; 0,8125 rem; tracking de 0,04 a 0,12 em; maiúsculas): só selos ("Prévia", "Exemplo", "Sugestões da IA").

### Named Rules
**A Regra do Número Tabular.** Todo número que muda ou que fica em coluna (quantidades, reais, contagens, etapas) usa `font-variant-numeric: tabular-nums`, para que os dígitos não dancem enquanto contam nem desalinhem nas tabelas.

**A Regra do Título Sozinho.** Nenhuma seção leva sobretítulo (o rótulo pequeno em maiúsculas acima do título). O título em Bricolage carrega a seção sozinho; rótulo em maiúsculas só existe como selo de estado.

**A Regra do Título Equilibrado.** Títulos usam `text-wrap: balance` e parágrafos usam `text-wrap: pretty`; nenhuma linha fica com uma palavra só.

## Layout

Coluna única centralizada com largura máxima de 1180 px e margem lateral de 1,25 rem (`min(100% - 2.5rem, 1180px)`). As seções do início têm respiro vertical fluido, de 3,5 a 6 rem, e alternam entre o branco e o Marinho Brisa para separar os blocos sem precisar de linhas.

- **Início:** o herói usa duas colunas (1,1fr de texto e 0,9fr da prévia) com o conteúdo centralizado na vertical. Abaixo de 960 px vira coluna única, com a prévia logo depois do botão.
- **Painel do plano:** cada seção é uma grade de duas colunas, com título e explicação à esquerda e conteúdo à direita. Abaixo de 900 px vira coluna única. O resumo do topo tem quatro cartões que se sobrepõem à faixa marinho.
- **Passo a passo:** coluna estreita. No celular (até 640 px), os botões Voltar e Continuar ficam presos no rodapé da tela, ao alcance do polegar.
- **Ritmo de espaçamento:** escala de 4, 8, 12, 16, 24, 32 e 48 px, mais um passo fluido para as seções.
- **Pontos de quebra observados:** 960, 900, 640, 560, 480, 420 e 400 px.
- **Rolagem:** o token `--folga-cabecalho` (5,5 rem: cabeçalho fixo de 68 px mais respiro) define o `scroll-padding-top` do `html`, o `scroll-margin-top` das seções do plano e o topo do mapa fixo.
- **Altura da página:** o `#root` é uma coluna com altura mínima de 100dvh e o conteúdo cresce, então o rodapé fica no fim da tela mesmo em páginas curtas.
- **Celular (até 560 px):** o herói fica mais compacto para o total em R$ da prévia caber na primeira tela de 375 x 740.

## Elevation & Depth

Profundidade discreta e em camadas. Os cartões brancos ficam sobre o branco ou o Marinho Brisa com uma sombra de duas camadas, uma de luz ambiente e outra de luz direta, sempre tingida de marinho e nunca preta. A sombra maior fica para o que precisa flutuar: a prévia ao vivo, o resumo do plano e o hover dos cartões. Os contornos finos internos (`inset 0 0 0 1px`) desenham as bordas sem pesar.

### Shadow Vocabulary
- **Repouso** (`box-shadow: 0 1px 2px rgb(15 27 61 / 0.06), 0 2px 8px rgb(15 27 61 / 0.06)`): cartões, marcador ativo do passo a passo e itens de lista.
- **Elevado** (`box-shadow: 0 2px 4px rgb(15 27 61 / 0.06), 0 12px 32px rgb(15 27 61 / 0.12)`): prévia ao vivo, resumo do plano e hover dos cartões de plano.

### Named Rules
**A Regra da Sombra Marinho.** Toda sombra usa o marinho (15 27 61) em baixa opacidade. Sombra preta pura deixa a página suja.

## Shapes

As formas são arredondadas e amigáveis, sem chegar ao infantil. Ações e etiquetas são pílulas completas (999 px). Campos e avisos têm cantos suaves de 8 px; cartões e a trilha do passo a passo, de 14 px; a prévia ao vivo, o cartão de maior destaque, de 22 px. Os marcadores numéricos do passo a passo são círculos de 26 px. O foco é um anel duplo (3 px na cor do fundo e mais 2 px de contraste) que acompanha o raio do elemento.

## Components

### Buttons
Firmes e acolhedores: pílulas sólidas e generosas que afundam levemente ao toque.
- **Shape:** pílula completa (999 px), 48 px de altura, 24 px de padding lateral e borda de 2 px reservada para não mudar o tamanho entre as variantes.
- **Principal:** Dourado Champanhe com texto Preto Noite; no hover, Dourado Luz. Uma única ação principal por área.
- **Escuro:** Marinho Meia-Noite com texto branco; no hover, Marinho Profundo.
- **Contorno:** transparente com borda e texto marinho; no hover, fundo Marinho Brisa. Sobre o marinho, inverte para borda branca.
- **Pequeno:** 44 px de altura, 16 px de padding e texto de 0,9375 rem, usado nas ações do painel e nos cartões.
- **Perigo:** Erro com texto branco, só na confirmação de apagar.
- **Estados:** `:active` reduz a escala para 0,97 com a curva de saída `cubic-bezier(0.22, 1, 0.36, 1)`; desabilitado fica com 55% de opacidade; o foco usa o anel duplo (marinho no claro, dourado no escuro).

### Chips
- **Atalhos do plano e tipos de festa:** pílulas de 44 px. Os atalhos têm fundo Marinho Brisa e texto marinho, numa faixa com rolagem horizontal no celular. Os tipos de festa são pílulas de contorno com seta.
- **Filtros de fornecedores:** pílulas de contorno com a contagem ao lado. O filtro selecionado fica preenchido de marinho.

### Avisos e progresso
- **Aviso de orçamento:** fundo tingido (Marinho Brisa, Sucesso Fundo ou Erro Fundo), cantos de 8 px e um ícone à esquerda (check quando cabe, alerta quando aperta ou falta). Sem faixa lateral colorida.
- **Dicas de economia:** cartão Marinho Brisa; quando o orçamento aperta ou falta, vira cartão marinho com título branco e marcadores dourados.
- **Barras e progresso:** trilho Marinho Brisa, preenchimento marinho e pílula completa, com a classe única `.progresso` para o checklist e os cartões de Meus planos.

### Cards / Containers
- **Corner Style:** 14 px nos cartões comuns e 22 px no cartão de dados.
- **Background:** branco; o cartão de dados (prévia ao vivo) é Marinho Meia-Noite, com linhas internas em branco a 12%.
- **Shadow Strategy:** Repouso, e Elevado no hover ou em destaque (ver Elevation & Depth).
- **Border:** contorno interno de 1 px em Cinza Linha.
- **Internal Padding:** 24 px; 32 px no cartão de dados (24 px abaixo de 420 px).

### Inputs / Fields
- **Style:** 48 px de altura, fundo branco, borda de 1,5 px em Cinza Borda, cantos de 8 px e texto de 1,0625 rem (nunca abaixo de 16 px, para o iPhone não dar zoom).
- **Focus:** a borda fica marinho e aparece o anel duplo.
- **Error:** borda em Erro com `aria-invalid`, mensagem em Erro 600 logo abaixo, e o foco vai para o primeiro campo inválido.
- **Rótulos:** Figtree 600 em marinho, sempre visíveis (nunca só placeholder). Campos numéricos usam `inputmode="numeric"`.

### Navigation
- **FAQ:** cartões brancos com `<details>`; o ícone "mais" à direita gira 45° quando abre.
- **Cabeçalho:** barra Marinho Meia-Noite fixa no topo, com 68 px de altura (60 px no celular). Logo "Festejo" em Bricolage 800 dourado à esquerda; links brancos em Figtree 600. O link ativo ganha um sublinhado dourado de 2 px. O botão principal pequeno fica à direita e, no celular, encurta para "Planejar".
- **Rodapé:** faixa Preto Noite com o logo dourado e o crédito do OpenStreetMap.

### Prévia ao vivo (componente de assinatura)
O cartão de dados do herói é a prova do produto. Fundo marinho, cantos de 22 px e sombra Elevado. Os campos editáveis (tipo de festa e convidados) são brancos sobre o marinho, com rótulos em Dourado Luz. Abaixo vêm o total em reais em Bricolage 800 Dourado Champanhe e três quantidades em linhas separadas por branco a 12%. Os números contam até o valor final (ContaNumero), e o selo "Prévia" fica no canto. Tudo sai das fórmulas reais, nunca de valores ilustrativos.

### Passo a passo (Stepper)
Trilha em Marinho Brisa com cantos de 14 px e quatro marcadores. Um bloco branco com sombra Repouso desliza até a etapa atual. O número da etapa é um círculo de 26 px: contorno cinza quando é futura, contorno marinho de 2 px quando é a atual, e fundo marinho com número dourado quando está concluída. O conteúdo entra deslizando 36 px na direção do avanço.

### Faíscas (ClickSpark)
Faíscas douradas saem do ponto do clique nas ações de conclusão: o botão final da página inicial e os itens marcados do checklist. É o único momento de festa explícita na interface.

## Do's and Don'ts

### Do:
- **Do** reserve o Dourado Champanhe para fundo de botão principal e do cartão de custo, e para texto ou detalhe sobre marinho ou preto; em fundo claro, o destaque é marinho.
- **Do** use números tabulares em todo valor, quantidade e contagem.
- **Do** mantenha os alvos de toque com pelo menos 44 px, inclusive links de cabeçalho, atalhos e controles de mapa.
- **Do** mostre os estados de carregando, vazio e erro com texto claro e uma ação de recuperação ("Tentar de novo").
- **Do** use as sombras de duas camadas tingidas de marinho (Repouso e Elevado) em vez de sombras novas.
- **Do** mantenha uma única ação principal dourada por área visível.

### Don't:
- **Don't** use o dourado sobre fundo branco ou claro, nem como texto (contraste de 2,3:1), nem como barra, borda ou fundo creme.
- **Don't** ponha sobretítulo em maiúsculas acima dos títulos de seção.
- **Don't** marque avisos com faixa lateral colorida (`border-left`) nem use caractere ("+", "×") no lugar de ícone.
- **Don't** invente números, depoimentos, parceiros ou fornecedores em telas, prévias ou vídeos: toda prova vem das fórmulas ou dos dados reais do mapa.
- **Don't** troque as pílulas por botões de canto reto, nem misture raios fora da escala (8, 14, 22 e 999 px).
- **Don't** use campos com fonte menor que 16 px.
- **Don't** esconda conteúdo atrás de animação: a revelação por rolagem só soma movimento a algo que já está no HTML.
