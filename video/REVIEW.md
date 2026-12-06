# REVIEW: vídeo de pitch do Festejo (2026-12-06)

## Escolhas criativas
- Roteiro A, "Sábado de churrasco": o mesmo churrasco do plano de exemplo atravessa o filme, do convite no grupo até o plano pronto. Os roteiros B e C, que não foram construídos, estão em `STORYLINES.md`.
- **Sem som**, porque o vídeo roda atrás da fala da Ana. A fala sincronizada está em `../docs/pitch/ROTEIRO-FALA.md`.
- Toda a interface é o site reconstruído com os tokens, as fontes e os textos reais. Os números são do plano de exemplo no ar: 36 adultos e 4 crianças, 4 horas, Botafogo e R$ 3.000, o que dá R$ 2.727, 13,5 kg de carne e 136 latas.
- O movimento segue a personalidade "Premium" da skill motion-design: chegadas em `expo.out`, câmera em `power2.inOut` e só um toque alegre (`back.out`) nas seleções e nos checks.
- As passagens entre cenas têm cinco tipos, cada um com uma causa na tela: whip, objeto que vira o mundo (a aba nova), zoom através do botão, íris a partir do clique e morph do botão em painel, além da inundação marinho no final.

## O que foi medido e o que só foi olhado
- **Medido:** `hyperframes check` com 0 erros em lint, runtime, layout, movimento e contraste.
- **Olhado:** as folhas de revisão (`snapshot --review`), com as cenas, os 5 cortes (de −0,2 s a +0,2 s) e a largura de celular, além de quadros avulsos de cada passo.
- **Não conferido por ninguém:** o vídeo tocando em tempo real num projetor. A fala também não foi cronometrada em voz alta.

## Avisos mantidos de propósito
- `film_silent`: o vídeo é sem som a pedido.
- `text_below_floor`: aparece em rótulos secundários da interface (22 a 27 px) e na visão geral do plano a 24% de escala, onde o texto não é para ser lido. Os textos principais ficam entre 28 e 150 px.
- `line_unread`: aparece em textos de apoio da interface, como a descrição das ideias de decoração e a ajuda do orçamento. A leitura está no título de cada parada, não nesses textos.
- `data-hold` no título do herói e na estimativa do passo 4: são pausas para leitura, já que a Ana fala por cima.

## Plano mais fraco e o que mudaria com mais tempo
- O cartão "Fornecedores perto" aparece no estado real de busca ("… buscando"), porque o Overpass (OpenStreetMap) respondeu 429 nas 30 tentativas de captura de 2026-12-06. Quando `node scripts/capturar-exemplo.ts` funcionar, vale pôr o número real e uma parada no mapa com os fornecedores.
- O quadro 0 mostra só o celular (o título entra 0,05 s depois). Funciona no projetor, mas uma miniatura para redes sociais pediria o título já no quadro 0.
