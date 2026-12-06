---
version: 1
slug: "src-pages-inicio-tsx"
primary_target: "src/paginas/inicio/Inicio.tsx"
related_targets: ["src/paginas/planejar/Planejar.tsx","src/paginas/plano/Plano.tsx","src/paginas/meus-planos/MeusPlanos.tsx"]
---

Escopo: página inicial do Festejo (`/`), modo Persuade. As rotas `/planejar`, `/plano/:id` e `/meus-planos` herdam o mesmo mundo (modo Operate).

Público: qualquer pessoa no Brasil organizando uma festa; demo no Rio. Ação: começar o passo a passo. Prova: a prévia ao vivo, com números das fórmulas reais. Sem depoimentos nem métricas inventadas.

## Direction contract

THESIS: o padrão da categoria executado com capricho; o herói prova o produto na hora com uma prévia que calcula ao vivo, em vez de uma foto de festa genérica.

OWN-WORLD: branco dominante, marinho #0F1B3D em barras e cartões de dados, dourado #C9A227 só sobre marinho ou preto, ou como fundo de botão com texto preto; títulos em Bricolage Grotesque 800, texto em Figtree; números tabulares; botões em pílula.

STORY: o visitante entende o que é (um plano completo), acredita (vê o cálculo mudar na frente dele) e clica em Planejar minha festa.

FIRST VIEWPORT: barra marinho com o logo dourado; à esquerda o título (SplitText) em duas ou três linhas, o subtítulo e o botão dourado; à direita um cartão marinho com tipo de festa e convidados editáveis, total em R$ e 3 quantidades que sobem com CountUp.

FORM: canon (padrão da categoria escolhido pelo usuário), seed: 36126ef342462200. Assinatura: a prévia ao vivo. Movimento: SplitText no título, CountUp nos números, Stepper no passo a passo, ClickSpark dourado no botão final e no checklist, revelações por rolagem com GSAP ScrollTrigger e Lenis.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
