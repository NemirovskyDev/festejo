# Worker de decoração do Festejo

Gera de 3 a 5 ideias de decoração para cada plano usando o **PiAgent** (`@earendil-works/pi-coding-agent`), no mesmo padrão do worker do Tô saindo. Roda fora da Vercel, numa máquina do time.

Se o worker estiver desligado, lento ou com erro, o site usa as ideias prontas de `src/lib/festa/decoracao.ts`. Quem usa o site nunca vê erro por causa da IA.

## Como funciona

1. O site manda `POST /decoracao` com só cinco campos: tipo de festa, convidados, crianças, tipo de espaço e verba de decoração. Endereço, nome e data não saem do navegador.
2. O worker valida o pedido com zod (`pedido.ts`) e recusa qualquer campo extra.
3. O agente (`agente.ts`) roda sem as ferramentas nativas do pi (nada de ler arquivo ou rodar comando) e com uma só ferramenta, `salvar_ideias`. Ela valida as ideias com o **mesmo schema do site** e confere regras que dependem do pedido: títulos repetidos, ideia mais cara que a verba inteira e soma muito acima do orçamento. Se algo falhar, o modelo recebe o erro e corrige, até 3 vezes.
4. Assim que as ideias são salvas, a sessão é encerrada. O limite de tempo é de 20 s; o site espera 25 s.

## Rodar

Precisa de Node 24 ou mais novo, que roda TypeScript direto, sem build.

```powershell
cd worker
npm install
copy .env.example .env
npm start
```

O login do PiAgent é o da assinatura (`~/.pi/agent/auth.json`, feito uma vez com `pi login`). Esse arquivo nunca vai para o Git. Para usar uma chave da API, veja o fim do `.env.example`.

No site, crie `.env.local` na raiz com `VITE_AGENTE_URL=http://localhost:8787` e reinicie o `npm run dev`.

## Rotas

| Rota | O que faz |
|---|---|
| `GET /saude` | Responde `{ "ok": true }` |
| `POST /decoracao` | Recebe o pedido e devolve `{ "ideias": [...], "origem": "ia" }` |

Respostas de recusa: 400 (pedido inválido), 403 (origem não permitida), 413 (corpo acima de 2 KB), 415 (não é JSON), 429 (muitos pedidos, com `Retry-After`) e 503 (IA ocupada, fora do ar ou no limite do dia).

## Segurança e custo

Não há login: quem tiver a URL pode chamar. Por isso:

- **Origem**: só os sites de `ORIGENS_PERMITIDAS` são aceitos. O cabeçalho dá para forjar fora do navegador, então isso barra o uso casual, não um ataque.
- **Taxa por IP**: 6 pedidos por minuto (`POR_MINUTO_POR_IP`).
- **Teto diário**: 300 chamadas ao modelo por dia (`LIMITE_DIARIO`).
- **Simultâneos**: 2 de cada vez (`SIMULTANEOS`). Acima disso, responde 503 na hora e o site usa as ideias prontas.
- **Cache**: o mesmo pedido devolve as mesmas ideias sem chamar o modelo de novo (até 200 pedidos, em memória).
- **Endereço**: o worker escuta só em `127.0.0.1`.

## Site publicado (Vercel)

O site na Vercel é `https`. Para ele alcançar o worker:

- **No computador que roda o worker**: o Chrome aceita chamar `http://localhost:8787` a partir de um site `https`. O worker já responde a permissão de rede privada que o Chrome pede.
- **Em outros aparelhos (celular da professora)**: `localhost` não existe lá. É preciso expor o worker por um túnel `https`, por exemplo o Cloudflare Tunnel. Depois:
  - use a URL do túnel em `VITE_AGENTE_URL`;
  - ponha `CONFIAR_PROXY=1` no `.env` do worker;
  - adicione o domínio da Vercel em `ORIGENS_PERMITIDAS`.

  Sem túnel, esses aparelhos recebem as ideias prontas.

## Verificar

```powershell
npm run verificar
```

O comando roda a checagem de tipos e os 15 testes (`node --test`). Os testes usam um gerador falso, então não gastam a cota do modelo.

## Dependências

`npm audit` aponta 2 alertas de severidade baixa no `minimatch`, que é dependência interna do pi. O worker não monta globs com dados de quem usa o site, então eles não se aplicam aqui. Reavalie quando o pi publicar uma versão nova.
