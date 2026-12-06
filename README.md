<div align="center">

# Festejo

**Quatro perguntas e a sua festa sai planejada: o que comprar, quanto gastar, como decorar, onde buscar e o que fazer a cada semana.**

[![Site no ar](https://img.shields.io/badge/site-festejo--henna.vercel.app-0F1B3D?labelColor=C9A227&logo=vercel&logoColor=white)](https://festejo-henna.vercel.app)
[![CI](https://github.com/NemirovskyDev/festejo/actions/workflows/ci.yml/badge.svg)](https://github.com/NemirovskyDev/festejo/actions/workflows/ci.yml)
![React 19](https://img.shields.io/badge/React-19-0F1B3D?logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-7-0F1B3D?logo=typescript&logoColor=white)
![Vite 8](https://img.shields.io/badge/Vite-8-0F1B3D?logo=vite&logoColor=white)
![Node 24](https://img.shields.io/badge/Node-24-0F1B3D?logo=nodedotjs&logoColor=white)

[Abrir o site](https://festejo-henna.vercel.app) · [Ver um plano de exemplo](https://festejo-henna.vercel.app/plano/exemplo) · [Assistir ao pitch](docs/pitch/festejo-pitch.mp4)

</div>

## Pitch em vídeo

[![Vídeo de pitch do Festejo: um churrasco para 40 pessoas planejado em quatro perguntas](docs/pitch/capa.png)](docs/pitch/festejo-pitch.mp4)

Vídeo de 1min30, sem som, feito para rodar atrás da apresentação. Ele mostra o caminho completo com os números reais do plano de exemplo: do convite no grupo ao plano pronto, passando pelas quatro perguntas. O roteiro da fala que acompanha o vídeo está em [`docs/pitch/ROTEIRO-FALA.md`](docs/pitch/ROTEIRO-FALA.md), e o projeto do vídeo (HTML + GSAP, renderizado com [HyperFrames](https://hyperframes.heygen.com)) fica em [`video/`](video/).

## O que é

O Festejo é um planejador de festas. A pessoa responde quatro perguntas (tipo de festa, convidados, local e orçamento) e recebe tudo numa tela só:

- **Compras:** quanto de comida e bebida levar, já arredondado para as embalagens do mercado.
- **Orçamento:** o valor dividido por categoria, com aviso se não cabe e dicas de onde economizar.
- **Decoração:** ideias que combinam com o tipo de festa e a verba.
- **Fornecedores:** lugares reais perto do endereço, num mapa.
- **Checklist:** o que fazer e a partir de quando, contando da data da festa.

Não precisa de cadastro. O plano fica salvo no navegador e pode ser compartilhado por link ou salvo em PDF.

Projeto feito para o pitch da Ana na faculdade.

## Como funciona

```mermaid
flowchart LR
  A["Quatro perguntas<br/>tipo, convidados, local, orçamento"] --> B["Regras de cálculo<br/>src/dominio (sem IA)"]
  B --> C["Plano na tela<br/>compras, orçamento, checklist"]
  B --> G["Decoração"]
  A -- "só o endereço" --> D["Nominatim + Overpass<br/>OpenStreetMap"]
  D --> E["Fornecedores no mapa"]
  B -. "tipo, convidados,<br/>espaço e verba" .-> F["Worker de IA (opcional)<br/>PiAgent"]
  F -. "ideias validadas" .-> G
  C --> H[("localStorage<br/>do navegador")]
  C --> I["Link para compartilhar<br/>e PDF"]
```

A parte de cálculo é determinística e testada: **a IA nunca decide quantidades nem preços**. Ela só sugere decoração, e mesmo isso é opcional. Se o worker estiver desligado, lento ou responder fora do formato, o site usa as ideias prontas e ninguém vê erro.

## Como rodar

Requisito: **Node 24**. O site roda em versões mais antigas, mas o worker depende da remoção nativa de tipos do TypeScript, que existe no Node 24.

```powershell
npm install
npm run dev
```

O site abre em `http://localhost:5173`. A configuração `festejo` em `.claude/launch.json` usa a porta 5180.

Sem configurar nada, tudo funciona. Para ter ideias de decoração geradas por IA, suba o worker (seção "IA" abaixo).

### Scripts

| Comando | O que faz |
|---|---|
| `npm run dev` | Servidor de desenvolvimento (Vite) |
| `npm run build` | Checa os tipos e gera o build de produção em `dist/` |
| `npm run preview` | Serve o `dist/` com os mesmos cabeçalhos de segurança da Vercel (lidos do `vercel.json`) |
| `npm run lint` | oxlint |
| `npm test` | Testes (Vitest) |
| `npm run verificar` | Lint, testes e build, em sequência |

## Estrutura

```text
src/
  main.tsx          Entrada: rotas (todas carregadas sob demanda)
  layout/           Cabeçalho, rodapé e ligação da rolagem suave
  paginas/
    inicio/         Página inicial e a prévia ao vivo
    planejar/       Passo a passo com as quatro perguntas
    plano/          Painel do plano; secoes/ tem compras, orçamento, decoração, fornecedores (mapa) e checklist
    meus-planos/    Planos salvos no navegador
    erros/          Página não encontrada e erro inesperado
  componentes/      Peças reutilizáveis: Passos, ContaNumero, TextoDividido, Faisca, Icone
  dominio/          Regras de negócio puras, sem tela e com testes: quantidades, preços, orçamento, checklist
  servicos/         O que fala com o mundo: OpenStreetMap, worker de IA, localStorage e link de compartilhar
  utilitarios/      Rolagem suave (GSAP + Lenis), título da aba e curva de animação
  styles/           Tokens (cores, tipografia, espaçamento) e estilos globais
worker/             Worker de IA (Node + PiAgent), roda separado do site
scripts/            capturar-exemplo.ts: grava uma cópia fixa dos fornecedores do plano de exemplo
video/              Projeto do vídeo de pitch (HyperFrames): cenas em compositions/, roteiro em SPEC.md
docs/               Textos do site, andamento da construção e o pitch (vídeo e roteiro de fala)
.github/            CI e modelos de issue e de pull request
```

A regra de dependência é de cima para baixo: as páginas usam `componentes`, `dominio`, `servicos` e `utilitarios`; o `dominio` não importa nada de tela, e é por isso que o worker consegue reaproveitá-lo.

## Como os números são calculados

**Quantidades e orçamento:** saem de fórmulas fixas em `src/dominio/`, ajustadas por tipo de festa, número de adultos e crianças e duração. Há uma margem de segurança de 10%, e as quantidades são arredondadas para as embalagens que se encontram no mercado.

**Preços:** são médias estimadas, sempre mostradas como estimativa.

## IA (opcional)

O worker em `worker/` gera ideias de decoração com o PiAgent (modelo Haiku). Ele recebe só o tipo de festa, o número de convidados, o espaço e a verba de decoração. Endereço e data nunca são enviados, e a resposta é validada antes de aparecer.

Para usar localmente:

1. Siga o `worker/README.md` e suba o worker em `http://localhost:8787`.
2. Copie `.env.example` para `.env.local`. A linha `VITE_AGENTE_URL=http://localhost:8787` já vem preenchida.
3. Reinicie o `npm run dev`.

Um worker em `localhost` só é usado quando o próprio site também está em `localhost`. Assim, um build publicado por engano com essa variável não tenta acessar a máquina de quem abre o site.

## Mapa e fornecedores

Os dados vêm do OpenStreetMap:

- **Nominatim:** transforma o endereço em coordenadas.
- **Overpass:** busca salões, buffets, açougues, confeitarias, lojas de festa, bebidas e mercados num raio de 3 km, com opção de ampliar para 6 km.

O Overpass público às vezes fica fora do ar. Por isso a busca segue esta ordem: cache no navegador (24 h) → três servidores do Overpass → Nominatim como reserva (também lê o OpenStreetMap, mas é mais lento: uma consulta por etiqueta, 1 por segundo). Se tudo falhar, aparece um aviso com o botão "Tentar de novo". O plano de exemplo (`/plano/exemplo`) usa uma cópia fixa de dados reais do OpenStreetMap (`src/dados/fornecedores-exemplo.json`), gerada por:

```powershell
node scripts/capturar-exemplo.ts
```

## Publicação

O site está na Vercel, ligado a este repositório: **todo push na `main` publica sozinho** em https://festejo-henna.vercel.app. O `vercel.json` traz o redirecionamento das rotas da SPA, a política de segurança de conteúdo (CSP) e os demais cabeçalhos de segurança.

- **Variável de ambiente:** não defina `VITE_AGENTE_URL` na Vercel, ou defina só com o endereço **https** do worker exposto por túnel. Sem ela, o site usa as ideias prontas.
- **Túnel do worker:** se usar, adicione o domínio da Vercel em `ORIGENS_PERMITIDAS` no `worker/.env`.

### Verificação automática

O GitHub Actions (`.github/workflows/ci.yml`) roda a cada push e pull request: lint, testes e build do site, e tipos e testes do worker.

## Privacidade

- **Planos:** ficam só no `localStorage` do navegador. Não há servidor próprio nem cadastro.
- **Link de compartilhar:** leva as respostas no fragmento `#` da URL, que não é enviado a nenhum servidor.
- **Endereço:** vai apenas para o Nominatim e o Overpass, que fazem a busca no mapa.

## Qualidade

- **Testes:** 40 no site (cálculo, armazenamento, link, OpenStreetMap, cliente de IA) e 15 no worker (limites de uso, validação, cache).
- **Desempenho:** Lighthouse 13.7 no build de produção, servido em HTTP/2 como na Vercel. No celular, LCP entre 1,8 e 2,5 s nas três páginas principais; no desktop, 98 a 99.
- **Acessibilidade e SEO:** 100 no Lighthouse. Telas testadas em 320, 375 e desktop, com alvos de toque de 44 px.

## Documentação do projeto

| Arquivo | Conteúdo |
|---|---|
| [`PRODUCT.md`](PRODUCT.md) | Produto, público, tom e princípios |
| [`DESIGN.md`](DESIGN.md) | Sistema de design: cores, tipografia, componentes e regras |
| [`docs/CONTEUDO.md`](docs/CONTEUDO.md) | Estrutura das páginas e todos os textos do site |
| [`docs/PROGRESSO.md`](docs/PROGRESSO.md) | O que está pronto e o que falta |
| [`docs/pitch/ROTEIRO-FALA.md`](docs/pitch/ROTEIRO-FALA.md) | Fala da apresentação, sincronizada com o vídeo |
| [`video/SPEC.md`](video/SPEC.md) | Roteiro técnico do vídeo: cenas, tempos, cores e movimento |
| [`worker/README.md`](worker/README.md) | Como subir e proteger o worker de IA |

## Créditos e licenças

- **[React Bits](https://reactbits.dev):** os componentes Stepper, CountUp, SplitText e ClickSpark foram adaptados como `Passos`, `ContaNumero`, `TextoDividido` e `Faisca` (MIT + Commons Clause).
- **Dados de mapa:** © colaboradores do [OpenStreetMap](https://www.openstreetmap.org/copyright) (ODbL).
- **Fontes:** Bricolage Grotesque e Figtree, ambas pela SIL Open Font License, via Fontsource.
- **Bibliotecas:** [GSAP](https://gsap.com) com ScrollTrigger e SplitText, [Lenis](https://lenis.darkroom.engineering), [Leaflet](https://leafletjs.com) com react-leaflet, React Router, zod.
