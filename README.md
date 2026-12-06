# Festejo

O site é um planejador de festas. A pessoa responde quatro perguntas (tipo de festa, convidados, local e orçamento) e recebe um plano numa tela só, com:

- quanto comprar de comida e bebida;
- orçamento dividido por categoria;
- ideias de decoração;
- fornecedores reais perto do endereço;
- checklist com prazos.

Não precisa de cadastro: o plano fica salvo no navegador e pode ser compartilhado por link ou PDF.

Projeto feito para o pitch da Ana na faculdade.

## Como rodar

Requisito: **Node 24**. O site e o worker foram testados nessa versão, e o worker depende da remoção nativa de tipos do TypeScript, que existe no Node 24.

```powershell
npm install
npm run dev
```

O site abre em `http://localhost:5173`. A configuração `festejo` em `.claude/launch.json` usa a porta 5180.

Sem configurar nada, tudo funciona. As ideias de decoração vêm de uma lista pronta por tipo de festa. Para ter ideias geradas por IA, suba o worker (seção "IA" abaixo).

## Scripts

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
  paginas/          Início, Planejar (passo a passo), Plano (painel), Meus planos, páginas de erro
  componentes/      Layout, Passos, PreviaAoVivo, ContaNumero, TextoDividido, Faisca, Icone
  componentes/plano Seções do painel: compras, orçamento, decoração, fornecedores (mapa), checklist
  lib/festa/        Regras de cálculo: quantidades, preços, orçamento, checklist (sem IA, com testes)
  lib/              Armazenamento local, link de compartilhar, OpenStreetMap, cliente do worker de IA
  styles/           Tokens (cores, tipografia, espaçamento) e estilos globais
worker/             Worker de IA (Node + PiAgent), roda separado do site
scripts/            capturar-exemplo.ts: grava uma cópia fixa dos fornecedores do plano de exemplo
```

As decisões de produto e de design estão em `PRODUCT.md`, `DESIGN.md` e `CONTEUDO.md`. O estado da construção está em `PROGRESSO.md`.

## Como os números são calculados

**Quantidades e orçamento:** saem de fórmulas fixas em `src/lib/festa/`, ajustadas por tipo de festa, número de adultos e crianças e duração. Há uma margem de segurança de 10%, e as quantidades são arredondadas para as embalagens que se encontram no mercado.

**Preços:** são médias estimadas, sempre mostradas como estimativa.

**IA:** a IA nunca decide quantidades nem preços. Ela só sugere decoração.

## IA (opcional)

O worker em `worker/` gera ideias de decoração com o PiAgent (modelo Haiku). Ele recebe só o tipo de festa, o número de convidados, o espaço e a verba de decoração. Endereço e data nunca são enviados. A resposta é validada antes de aparecer. Se o worker cair, demorar ou responder fora do formato, o site usa as ideias prontas sem mostrar erro.

Para usar localmente:

1. Siga o `worker/README.md` e suba o worker em `http://localhost:8787`.
2. Copie `.env.example` para `.env.local`. A linha `VITE_AGENTE_URL=http://localhost:8787` já vem preenchida.
3. Reinicie o `npm run dev`.

Um worker em `localhost` só é usado quando o próprio site também está em `localhost`. Assim, um build publicado por engano com essa variável não tenta acessar a máquina de quem abre o site.

## Mapa e fornecedores

Os dados vêm do OpenStreetMap:

- **Nominatim:** transforma o endereço em coordenadas.
- **Overpass:** busca salões, buffets, açougues, confeitarias, lojas de festa, bebidas e mercados num raio de 3 km, com opção de ampliar para 6 km.

O Overpass público às vezes fica fora do ar. Por isso o site tenta três servidores em sequência e, se todos falharem, mostra um aviso com o botão "Tentar de novo". O plano de exemplo (`/plano/exemplo`) pode usar uma cópia fixa de dados reais, gerada por:

```powershell
node scripts/capturar-exemplo.ts
```

## Publicar na Vercel

O `vercel.json` já traz o redirecionamento das rotas da SPA, a política de segurança de conteúdo (CSP) e os cabeçalhos de segurança. Antes de publicar:

- **Variável de ambiente:** não defina `VITE_AGENTE_URL` na Vercel, ou defina só com o endereço **https** do worker exposto por túnel. Sem ela, o site usa as ideias prontas.
- **Túnel do worker:** se usar, adicione o domínio da Vercel em `ORIGENS_PERMITIDAS` no `worker/.env`.

## Privacidade

- **Planos:** ficam só no `localStorage` do navegador. Não há servidor próprio nem cadastro.
- **Link de compartilhar:** leva as respostas no fragmento `#` da URL, que não é enviado a nenhum servidor.
- **Endereço:** vai apenas para o Nominatim e o Overpass, que fazem a busca no mapa.

## Qualidade

Medição com o Lighthouse 13.7 no build de produção, servido em HTTP/2 como na Vercel:

- **Celular:** LCP entre 1,8 e 2,5 s nas três páginas principais.
- **Desktop:** desempenho entre 98 e 99.
- **Acessibilidade e SEO:** 100.

O site também foi testado em telas de 320 e 375 px e no desktop, com alvos de toque de 44 px.

## Créditos e licenças

- **[React Bits](https://reactbits.dev):** os componentes Stepper, CountUp, SplitText e ClickSpark foram adaptados como `Passos`, `ContaNumero`, `TextoDividido` e `Faisca` (MIT + Commons Clause).
- **Dados de mapa:** © colaboradores do [OpenStreetMap](https://www.openstreetmap.org/copyright) (ODbL).
- **Fontes:** Bricolage Grotesque e Figtree, ambas pela SIL Open Font License, via Fontsource.
- **Bibliotecas:** [GSAP](https://gsap.com) com ScrollTrigger e SplitText, [Lenis](https://lenis.darkroom.engineering), [Leaflet](https://leafletjs.com) com react-leaflet, React Router, zod.
