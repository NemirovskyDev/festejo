# SPEC: vídeo de pitch do Festejo (roteiro A, "Sábado de churrasco")

```text
GOAL:    quem assiste ao pitch entende, sem som, que o Festejo transforma "vou dar uma festa" num plano
         pronto (quantidades, orçamento e checklist) em poucos passos, e guarda o endereço do site.
OUTPUT:  HyperFrames, 1920 x 1080, 30 fps, MP4 sem áudio.
TIME:    90 s x 30 = 2700 quadros. Sem música (roda atrás da fala da Ana). Roteiro de fala sincronizado em
         ../docs/pitch/ROTEIRO-FALA.md.
LOOK:    o meio é a própria interface do site, reconstruída com os tokens reais (src/styles/tokens.css).
         Chão: branco #FFFFFF e cinza-azulado #F4F6FA; mundos fortes em marinho #0F1B3D.
         Tinta: marinho #0F1B3D (títulos), cinza #3A3D47 e #5D6170 (texto).
         Acento: dourado #C9A227 só em botão (com texto preto), no cartão do custo e na marca final;
         nunca como texto sobre fundo claro.
         Títulos: Bricolage Grotesque 700, 84 a 120 px, tracking -2%. Texto: Figtree 500, 28 a 40 px.
         Interface mostrada entre 1,5 e 2 vezes o tamanho real; nenhum texto lido abaixo de 26 px.
         Profundidade: as sombras do site (sombra-2: 0 12px 32px marinho a 12%). Sem grão e sem vinheta.
OBJECTS: celular (moldura preta de 28 px de raio, conversa de grupo); janelas de navegador genéricas
         (3 bolinhas, barra de endereço, campo de busca, sem marca de buscador); bloco de anotações com contas
         riscadas; o site do Festejo (cabeçalho marinho, herói, passo a passo, painel do plano); cursor
         preto com borda branca, 64 px (6% da altura).
MOTION:  personalidade "Premium" (skill motion-design): assinatura expo.out (= cubic-bezier(0.22,1,0.36,1)
         do site) em toda chegada; câmera e inundações de cor em power2.inOut; saídas em power3.in,
         40% mais curtas que as entradas. Durações: rápida 0,25 s, padrão 0,5 s, lenta 0,9 s.
         Escalonamento: palavras 0,07 s, itens de lista 0,06 s, total nunca acima de 0,5 s.
         Sem quique em interface; só a seleção do cartão tem back.out(1.4) de 0,25 s (alegria, uma vez).
         Três camadas: primária (o que o cursor toca), secundária (sombra, marcação do passo, contador),
         ambiente (a câmera que se aproxima e recua entre seções, nunca loop de respiração).
SHOTS:
  S1 convite   0–8 s    celular entra já com a 1ª mensagem; respostas chegam (0,6 s cada); o contador
                        "40 confirmados" rola; título "Sábado tem churrasco / para 40 pessoas" palavra a palavra.
                        Passa: o celular sai pela esquerda (whip) e as janelas entram pelo mesmo vetor.
  S2 caos      8–19 s   janelas de busca se empilham (uma a cada 1,1 s), bloco de anotações com chutes
                        riscados; título fixo "Quanto ___?" com a palavra rolando (comprar, gastar,
                        contratar). Passa: cursor abre uma aba nova, digita festejo-henna.vercel.app e a
                        janela cresce até virar a tela (objeto vira o mundo).
  S3 site      19–27 s  herói real do site, título palavra a palavra, prévia "Faça um teste". Cursor clica
                        em "Planejar minha festa". Passa: zoom através do botão dourado.
  S4 passos    27–57 s  palco fixo: cartão do passo a passo com a barra Tipo · Convidados · Local · Orçamento.
                        Título à esquerda, um por passo: "Escolha a festa", "Diga quantos vêm",
                        "Diga onde vai ser", "Diga quanto quer gastar". Troca de passo por blur swap
                        no mesmo palco. Passa: "Montar meu plano" se transforma no cabeçalho do plano (morph).
  S5 plano     57–80 s  cabeçalho marinho "Seu churrasco para 40 pessoas"; cartões de resumo contam
                        (R$ 2.727, 40, 11); a câmera desce pelo painel: compras, orçamento, decoração,
                        checklist, cada parada com a interface agindo (linhas entram, barras crescem,
                        caixas são marcadas). Passa: inundação marinho.
  S6 final     80–90 s  "Tudo num plano só" palavra a palavra; a marca entra com o F dourado, o nome
                        aparece por máscara ao lado, botão "Planejar minha festa" e o endereço do site.
                        Segura 3 s.
BANNED:  vazio escuro com coisas pequenas flutuando; brilho, partículas e orbes; gradientes roxos ou azuis
         e cartões de vidro; papel creme com serifa; tudo centralizado; tudo entrando com fade e subida;
         texto que se mexe enquanto é lido; três cartões em fila como recurso; logo no canto;
         número, depoimento ou parceiro que o site não tem; dourado como texto sobre fundo claro.
QA:      2 s (celular legível, sem quadro vazio); 12 s (caos legível, palavra rolando); 22 s (herói igual ao
         site); 31, 38, 45, 51 s (cada passo com o valor real); 60 s (cartões do resumo); 66 s (tabela de
         compras); 71 s (orçamento e faixa "Cabe no seu orçamento"); 77 s (checklist 3 de 11); 88 s (marca,
         botão e endereço). Conferir também as transições 8, 19, 27, 57 e 80 s no meio do movimento.
```

## Fonte dos números (todos do plano de exemplo no ar, 2026-12-06)
Churrasco, 40 adultos, 4 horas, Botafogo (Rio de Janeiro), sábado 16/01, orçamento informado R$ 3.000.
Custo estimado R$ 2.727; folga R$ 273; carne 13,5 kg (R$ 743); linguiça 3,5 kg (R$ 98); pão de alho
85 unidades (R$ 238); cerveja 136 latas de 350 ml (R$ 571); refrigerante 10 garrafas de 2 L (R$ 110);
divisão: comida R$ 1.196 (44%), bebida R$ 737 (27%), local R$ 0 (0%), decoração R$ 230 (8%), extras
R$ 564 (21%); checklist com 11 itens.
