# Festejo: progresso da construção

Arquivo de continuidade (fica em `docs/`). Se uma sessão nova assumir, leia isto, depois `PRODUCT.md`, `docs/CONTEUDO.md` e `.impeccable/surfaces/src-pages-inicio-tsx.md` (contrato de direção).

## Decisões fechadas
- Nome Festejo. React + Vite + TypeScript 7, oxlint, Vitest. Deploy futuro na Vercel (só com OK do Bernardo).
- Cores: branco, marinho #0F1B3D, dourado #C9A227, preto #0B0B0C. Fontes Bricolage Grotesque (títulos) e Figtree (texto). Dourado nunca como texto sobre branco.
- Herói com prévia ao vivo. Componentes adaptados da React Bits: Stepper → `Passos`, CountUp → `ContaNumero` (GSAP), SplitText → `TextoDividido`, ClickSpark → `Faisca`.
- IA: worker do PiAgent (padrão do Tô saindo, `Pessoal/Hackathons/BuildersDay/to-saindo/worker/agente.ts`), cliente em `src/servicos/agente.ts` com reserva por regras.
- Fornecedores: Nominatim + Overpass (OpenStreetMap). Planos no localStorage. Link de compartilhar no fragmento `#`.
- Overpass instável (2026-12-05: principal "at capacity", espelhos com banco fora do ar). Solução: espelhos em sequência (`SERVIDORES_OVERPASS`, 10 s cada) e, no plano de exemplo, cópia fixa em `src/dados/fornecedores-exemplo.json` gerada por `node scripts/capturar-exemplo.ts`.
- Prévias de design vão como mini demos na conversa (show_widget), não no navegador.

## Feito
- [x] Base: package.json, configs, index.html (SEO e OG), vercel.json com cabeçalhos de segurança, favicon, `.claude/launch.json` (porta 5180).
- [x] Lógica com testes (36 passando): `src/dominio/*`, `src/servicos/{armazenamento,compartilhar,osm,agente,exemplo}.ts`.
- [x] Estilos: `src/styles/{tokens,global}.css`.
- [x] Componentes: Icone, ContaNumero, TextoDividido (prop `id`), Faisca (prop `bloco`, sem faísca dupla em label), Passos, Layout (botão vira "Planejar" no celular), PreviaAoVivo.
- [x] Páginas: Inicio (+css), Planejar (+css: 4 passos, rascunho, `?tipo=`, `?convidados=`, `?editar=id`, Nominatim no passo 3, estimativa ao vivo no passo 4, rodapé fixo no celular), Plano (+css: exemplo, compartilhado, salvo; compras, orçamento, decoração, fornecedores com mapa lazy, checklist; compartilhar, PDF, salvar cópia), MeusPlanos (+css, diálogo nativo), NaoEncontrada, ErroDeRota.
- [x] Componentes do plano em `src/paginas/plano/secoes/` (SecaoCompras, SecaoOrcamento, SecaoDecoracao, SecaoFornecedores, SecaoChecklist, MapaFornecedores).
- [x] `npm run verificar` limpo (lint sem avisos, 36 testes, build).
- [x] Navegador: fluxo completo testado (passo a passo → plano salvo), desktop e 390 px sem rolagem lateral; tabela de compras vira blocos no celular.

- [x] Worker do PiAgent em `worker/` (ver `worker/README.md`): Node 24 sem build, `POST /decoracao` e `GET /saude`, pedido validado com zod (`.strict()`), uma ferramenta `salvar_ideias` validada com o mesmo `IdeiasSchema` do site, Haiku, 20 s de limite. Travas: origem, 6/min por IP, 300/dia, 2 simultâneos, cache, corpo até 2 KB, escuta em 127.0.0.1. 15 testes (`node --test`) e tipos limpos. Testado de verdade: 4 ideias em 5,8 s, e no site o exemplo mostra "Sugestões da IA".
- [x] `.env.example` na raiz (`VITE_AGENTE_URL`) e em `worker/`. `.env.local` e `worker/.env` locais criados (ignorados pelo Git).

## Falta
- [x] Overpass instável resolvido (2026-12-06). Causa: espelhos devolvendo 429/HTML, e o script de captura rodando no Node sem `User-Agent` (o Nominatim responde 403 sem ele). Solução: busca ao vivo = cache no `localStorage` (24 h, `cacheFornecedores.ts`) → Overpass (8 s por espelho) → Nominatim por etiqueta (`[shop=butcher]` com `viewbox`, mesmo domínio já liberado na CSP). `src/dados/fornecedores-exemplo.json` capturado com dados reais (35 lugares, Botafogo, 3 km); o exemplo não depende mais de rede para os fornecedores. Limites: Nominatim devolve até 40 por etiqueta antes de cortar pelo raio (pode perder lugares em área muito densa) e não traz alguns detalhes que o Overpass traz.
- [ ] Para o celular da professora ver ideias da IA no site publicado: túnel https para o worker (Cloudflare Tunnel) + domínio da Vercel em `ORIGENS_PERMITIDAS`. Sem isso, ideias prontas (funciona igual).
- [x] Camadas de qualidade (2026-12-05): Lighthouse 13.7 no build de produção, 3 páginas × celular/desktop. Resultado final: a11y, boas práticas e SEO 100 em tudo; desempenho desktop 100; celular 95 (início), 94 (passo a passo), 88 (plano). Correções: constantes sem zod em `src/lib/festa/constantes.ts` (pacote principal 189 → 163 kB gzip), altura mínima no carregamento lazy (CLS 0,17 → 0), `public/robots.txt`, nome acessível dos marcadores do passo a passo, CSP no `vercel.json` (o `vite preview` lê os mesmos cabeçalhos), `config({ jitless: true })` do zod no topo de tipos/decoracao/osm (senão o teste de eval do zod viola a CSP). COOP removido: quebra a medição do Lighthouse e não protege nada aqui.
- [x] Desempenho no celular (2026-12-06). Todas as páginas lazy (início também); GSAP/Lenis em `src/utilitarios/rolagemSuave.ts`, carregado só depois do `load`; ContaNumero sem GSAP (rAF + `src/lib/suavizar.ts`, com teste). Pacote principal 163 → 101 kB gzip. Medição em HTTP/2 + Brotli (como a Vercel), Lighthouse 13.7 celular: início LCP ~2,45 s, passo a passo ~1,8 s, plano ~2,3 s (mediana de 4 rodadas; varia 2,30–2,75 s e TBT 79–385 ms); desktop 98–99; a11y e SEO 100 nas 3 páginas. Testado e DESCARTADO: pré-carregar fontes e pacotes da rota no HTML — em HTTP/2 piorou o LCP (plano 2,3 → 2,8–3,0 s) porque tira banda do pacote principal (comentário no `vite.config.ts`). ATENÇÃO para medir: o `vite preview` é HTTP/1.1 e o Lighthouse penaliza vários pacotes nele; medir em HTTP/2 (servidor de medição ficou só no scratchpad da sessão: node http2 + certificado autoassinado + `--ignore-certificate-errors`).
- [x] Rodada do celular (2026-12-06, 375 e 320 px, toque emulado): fluxo completo do passo a passo, validação com foco no campo, `inputmode="numeric"`, nenhum campo com fonte < 16 px (sem zoom no iPhone), sem rolagem lateral em nenhuma página. Correções: ao trocar de passo com a página rolada, volta para o topo do passo a passo (antes o título ficava atrás do cabeçalho); `scroll-padding-top` global (cabeçalho fixo) e `scroll-padding-bottom` no passo a passo (barra fixa + teclado virtual); barra fixa com "Montar meu plano" numa linha; alvos de toque de 44 px (botões pequenos, atalhos do plano, links dos fornecedores, logo e links do cabeçalho, zoom do mapa); link de compartilhar já focado e selecionado quando a cópia automática falha; resumo "Fornecedores perto" mostra "—" (indisponível) quando o mapa falha, em vez de ficar em "…"; rolagem do fundo travada com o diálogo aberto. Conferidos: diálogo (foco em "Manter", volta ao botão), mapa com arrasto de um dedo desligado e pinça ligada, link compartilhado aberto no celular.
- [x] Segurança de publicação: `urlDoAgente` só aceita worker em `localhost` quando a própria página também é local (um build publicado com `VITE_AGENTE_URL=localhost` não tenta acessar a rede local de quem abre). Na Vercel: não definir `VITE_AGENTE_URL`, ou definir só com a URL https do túnel. 40 testes.
- [x] Revisão final do impeccable (2026-12-06). O revisor apontou 8 correções e todas foram aplicadas:
  - dourado fora do fundo claro: barras e progresso marinho, dicas num cartão marinho, token `--dourado-texto` removido;
  - sobretítulos removidos em todas as telas;
  - total da prévia na primeira tela de 375 x 740;
  - aviso do orçamento com ícone e sem faixa lateral;
  - ícone "mais" no FAQ;
  - rodapé no fim da tela em páginas curtas;
  - tokens `--folga-cabecalho`, `--sucesso-50` e `--erro-sobre-escuro`, e classe única `.progresso`.
  - `DESIGN.md` e `.impeccable/design.json` foram escritos.
  - Ideias do revisor ainda não feitas: as pílulas de "Escolha a sua" alimentarem a prévia, um botão dourado a menos no primeiro viewport, `::selection` com a cor da marca e o cartão órfão na grade de decoração.
- [x] Repositório privado criado em 2026-12-06: https://github.com/NemirovskyDev/festejo (branch `main`, 7 commits).
- [x] Repaginada do repositório (2026-12-06): `src/` reorganizado por responsabilidade (`paginas/<página>/`, `componentes/`, `dominio/`, `servicos/`, `utilitarios/`, `layout/`, `styles/`), `CONTEUDO.md` e `PROGRESSO.md` em `docs/` (`PRODUCT.md` e `DESIGN.md` ficam na raiz: a ferramenta de design lê de lá), `.gitattributes` e `.editorconfig` (LF), CI no GitHub Actions (site e worker), modelos de issue e PR, README novo com selos e diagrama, descrição e tópicos no GitHub. Lint, 40 testes, build e 15 testes do worker passam; site no ar conferido depois.
- [x] Publicado na Vercel em 2026-12-06: https://festejo-henna.vercel.app (projeto `festejo`, time `bernardoborges15-7431`, ligado ao GitHub: cada push na `main` publica sozinho). Conferido no ar: 6 telas sem erro de console nem bloqueio da CSP, cabeçalhos de segurança e cache dos assets corretos. `VITE_AGENTE_URL` não está definida, então o site usa as ideias prontas.
- [ ] Fazer push para publicar a cópia fixa do exemplo (aguarda OK do Bernardo).
- [ ] `ecc-santa-method` antes de publicar.
- [ ] Testar num celular de verdade (o navegador embutido só emula): teclado virtual real, `navigator.share`, "Salvar em PDF" (impressão) e o mapa com dados reais do Overpass. Em 2026-12-06 o Overpass seguia instável (principal sem resposta no navegador; espelhos com o banco fora do ar), então o mapa foi conferido com dados simulados.
- [x] Vídeo de pitch de 1min30, sem som (2026-12-06): projeto HyperFrames em `video/` (roteiro A, "Sábado de churrasco"; detalhes em `video/SPEC.md` e `video/REVIEW.md`), MP4 em `docs/pitch/festejo-pitch.mp4`, fala sincronizada em `docs/pitch/ROTEIRO-FALA.md` e seção no README. Para editar: `cd video` e `npx hyperframes preview`; para gerar de novo: `npx hyperframes render -o ../docs/pitch/festejo-pitch.mp4 --crf 20`.
- [ ] Vídeo: quando o Overpass voltar e a captura do exemplo funcionar, trocar o "… buscando" do cartão "Fornecedores perto" pelo número real e, se valer, incluir uma parada no mapa.
- [x] README do projeto e `.env.example` (2026-12-06).
