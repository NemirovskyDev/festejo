# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

React + Vite, publicado na Vercel. A IA roda num worker Node separado com o SDK do PiAgent (`claude-haiku-5-5`, login pela assinatura), no mesmo padrão do projeto Tô saindo. O site nunca depende do worker para funcionar: se ele cair, entram respostas de reserva geradas por regras.

## Users

Qualquer pessoa no Brasil que vai organizar uma festa, de qualquer tipo (aniversário, churrasco, casamento, 15 anos, chá, confraternização), e não sabe por onde começar: quanto comprar, onde fazer, quem contratar e quanto vai gastar.

Público secundário, só para a demonstração: a professora e a turma que assistem ao pitch de 1min30 da Ana na faculdade.

## Product Purpose

Transformar "vou dar uma festa" num plano pronto para executar. O usuário responde algumas perguntas em etapas e recebe numa tela só: quantidade de comida e bebida, ideias de decoração, locais e fornecedores reais perto dele, o orçamento dividido por categoria e um checklist.

Sucesso: a pessoa sai com um plano que consegue seguir, sem precisar juntar informação de vários sites.

## Positioning

Tudo num lugar só. Um chat de IA devolve texto solto e o Google devolve links soltos; aqui sai um plano completo em poucos minutos, com números exatos, fornecedores reais da região e um checklist que fica salvo.

## Operating Context

- Fluxo passo a passo: tipo de festa → número de convidados → local (informado ou "me sugere") → orçamento → painel do plano.
- O plano fica salvo no navegador, sem login, e pode ser compartilhado por link ou PDF.
- Uso principal no celular e no computador.
- Na apresentação, um vídeo promocional animado de 1min30, sem som, roda enquanto a Ana fala; o site em si não precisa ser demonstrado ao vivo.

## Capabilities and Constraints

- Calculadora de comida e bebida por fórmulas fixas, ajustadas por tipo de festa (sempre funciona, sem IA).
- Orçamento total distribuído entre comida, local, decoração e extras, por fórmulas.
- Decoração e plano completo gerados pela IA (PiAgent), com resposta de reserva por regras se a IA falhar ou demorar.
- Locais e fornecedores reais buscados no OpenStreetMap a partir do endereço, válidos para todo o Brasil; a demonstração usa endereços do Rio de Janeiro.
- Checklist marcável, salvo no navegador.
- A IA nunca recebe dados pessoais além do necessário; a saída dela é validada antes de aparecer na tela.
- Em aberto: o nome do produto.

## Brand Commitments

- Paleta definida pela Ana (obrigatória): **branco, dourado, azul-escuro e preto**. Tons exatos e proporções ainda vão ser escolhidos.
- Direção escolhida (2026-12-05): o padrão da categoria, executado com capricho. Layout que o visitante de sites de festa já conhece (título, imagem, ação principal, recursos), sem metáfora de objeto. O nível de acabamento é o das referências da categoria.
- Nome: **Festejo**.
- Combinação escolhida (2026-12-05): "Marinho moderno". Branco #FFFFFF, marinho #0F1B3D, dourado #C9A227, preto #0B0B0C; títulos em Bricolage Grotesque e texto em Figtree. O dourado nunca é usado como texto sobre branco (contraste de 2,3:1); aparece sobre o marinho ou o preto, ou como fundo de botão com texto preto.
- Régua de acabamento: Partiful, Paperless Post e Linear.

## Evidence on Hand

Nenhuma. Não há usuários, depoimentos, números de uso, parceiros nem fornecedores cadastrados. Nada disso pode ser inventado no site ou no vídeo.

## Product Principles

1. Sai um plano executável, não uma conversa: tudo vira número, lista ou contato.
2. Números confiáveis vêm de fórmula; a IA entra onde criatividade ajuda (decoração e ideias).
3. O site funciona mesmo se a IA ou a internet do mapa falharem.
4. Zero barreira: sem cadastro para começar nem para salvar.
5. Serve para qualquer festa: o tipo escolhido no início muda tudo o que vem depois.
