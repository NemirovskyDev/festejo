import http from 'node:http'
import type { Ideia } from '../src/lib/festa/decoracao.ts'
import { chaveDoPedido, PedidoSchema, type Pedido } from './pedido.ts'

/**
 * Servidor HTTP do worker. Uma rota útil (POST /decoracao) e uma de saúde (GET /saude).
 * Não há login: quem tem a URL pode chamar. Por isso as travas abaixo (origem, taxa por IP,
 * teto diário, chamadas simultâneas e cache) protegem a cota da assinatura do PiAgent.
 * Qualquer recusa é segura para o site: sem resposta 200 ele usa as ideias prontas.
 */

export interface Gerador {
  (pedido: Pedido): Promise<{ ideias: Ideia[]; modelo?: string }>
}

export interface OpcoesServidor {
  gerar: Gerador
  /** Origens do site que podem chamar (ex.: http://localhost:5180, https://festejo.vercel.app). */
  origens: string[]
  porMinutoPorIp?: number
  limiteDiario?: number
  simultaneos?: number
  /** Atrás de um túnel (Cloudflare), o IP real vem nos cabeçalhos; sem túnel, nunca confie neles. */
  confiarProxy?: boolean
  log?: (mensagem: string) => void
  agora?: () => number
}

const LIMITE_CORPO_BYTES = 2048
const MAX_CACHE = 200
const UM_MINUTO = 60_000

class ErroHttp extends Error {
  readonly status: number
  constructor(status: number, mensagem: string) {
    super(mensagem)
    this.status = status
  }
}

function lerCorpo(req: http.IncomingMessage): Promise<string> {
  return new Promise((resolve, reject) => {
    const declarado = Number(req.headers['content-length'] ?? 0)
    if (declarado > LIMITE_CORPO_BYTES) {
      reject(new ErroHttp(413, 'Pedido grande demais.'))
      return
    }
    let tamanho = 0
    const partes: Buffer[] = []
    req.on('data', (parte: Buffer) => {
      tamanho += parte.length
      if (tamanho > LIMITE_CORPO_BYTES) {
        reject(new ErroHttp(413, 'Pedido grande demais.'))
        req.destroy()
        return
      }
      partes.push(parte)
    })
    req.on('end', () => resolve(Buffer.concat(partes).toString('utf8')))
    req.on('error', reject)
  })
}

function responder(res: http.ServerResponse, status: number, corpo: unknown, extras: Record<string, string> = {}) {
  if (res.headersSent) return
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff',
    ...extras,
  })
  res.end(JSON.stringify(corpo))
}

export function criarServidor(o: OpcoesServidor): http.Server {
  const porMinuto = o.porMinutoPorIp ?? 6
  const limiteDiario = o.limiteDiario ?? 300
  const simultaneos = o.simultaneos ?? 2
  const log = o.log ?? (() => {})
  const agora = o.agora ?? Date.now
  const origens = new Set(o.origens.map((x) => x.replace(/\/$/, '')))

  const pedidosPorIp = new Map<string, number[]>()
  const cache = new Map<string, Ideia[]>()
  const emAndamento = new Map<string, Promise<Ideia[]>>()
  let ativos = 0
  let dia = ''
  let chamadasHoje = 0

  const ipDe = (req: http.IncomingMessage): string => {
    if (o.confiarProxy) {
      const cf = req.headers['cf-connecting-ip']
      if (typeof cf === 'string' && cf) return cf
      const xff = req.headers['x-forwarded-for']
      if (typeof xff === 'string' && xff) return xff.split(',')[0]!.trim()
    }
    return req.socket.remoteAddress ?? 'desconhecido'
  }

  /** Janela deslizante de 1 minuto por IP. Devolve os segundos até liberar, ou 0 se pode seguir. */
  const esperaDoIp = (ip: string): number => {
    const t = agora()
    const recentes = (pedidosPorIp.get(ip) ?? []).filter((x) => t - x < UM_MINUTO)
    if (recentes.length >= porMinuto) {
      pedidosPorIp.set(ip, recentes)
      return Math.ceil((UM_MINUTO - (t - recentes[0]!)) / 1000)
    }
    recentes.push(t)
    pedidosPorIp.set(ip, recentes)
    // Evita crescer sem limite com muitos IPs diferentes.
    if (pedidosPorIp.size > 5000) {
      for (const [chave, lista] of pedidosPorIp) if (!lista.some((x) => t - x < UM_MINUTO)) pedidosPorIp.delete(chave)
    }
    return 0
  }

  const guardarNoCache = (chave: string, ideias: Ideia[]) => {
    cache.set(chave, ideias)
    if (cache.size > MAX_CACHE) cache.delete(cache.keys().next().value!)
  }

  async function decoracao(req: http.IncomingMessage, res: http.ServerResponse, cors: Record<string, string>) {
    const tipo = req.headers['content-type'] ?? ''
    if (!tipo.toLowerCase().startsWith('application/json')) throw new ErroHttp(415, 'Envie JSON.')

    const espera = esperaDoIp(ipDe(req))
    if (espera > 0) {
      responder(res, 429, { erro: 'Muitos pedidos. Tente de novo em instantes.' }, { ...cors, 'Retry-After': String(espera) })
      return
    }

    let json: unknown
    try {
      json = JSON.parse(await lerCorpo(req))
    } catch (erro) {
      if (erro instanceof ErroHttp) throw erro
      throw new ErroHttp(400, 'JSON inválido.')
    }
    const pedido = PedidoSchema.safeParse(json)
    if (!pedido.success) throw new ErroHttp(400, `Pedido inválido: ${pedido.error.issues.map((i) => i.path.join('.') || i.message).join(', ')}.`)

    const chave = chaveDoPedido(pedido.data)
    const guardadas = cache.get(chave)
    if (guardadas) {
      responder(res, 200, { ideias: guardadas, origem: 'ia', cache: true }, cors)
      return
    }

    // Dois pedidos iguais ao mesmo tempo (duas abas, StrictMode) dividem a mesma chamada ao modelo.
    let promessa = emAndamento.get(chave)
    if (!promessa) {
      const hoje = new Date(agora()).toISOString().slice(0, 10)
      if (hoje !== dia) {
        dia = hoje
        chamadasHoje = 0
      }
      if (chamadasHoje >= limiteDiario) throw new ErroHttp(503, 'Limite diário de ideias atingido.')
      if (ativos >= simultaneos) throw new ErroHttp(503, 'A IA está ocupada agora.')
      chamadasHoje += 1
      ativos += 1
      const inicio = agora()
      promessa = o
        .gerar(pedido.data)
        .then((r) => {
          guardarNoCache(chave, r.ideias)
          log(`ideias geradas para ${pedido.data.tipo} (${pedido.data.convidados} convidados) em ${agora() - inicio} ms${r.modelo ? ` com ${r.modelo}` : ''}`)
          return r.ideias
        })
        .finally(() => {
          ativos -= 1
          emAndamento.delete(chave)
        })
      emAndamento.set(chave, promessa)
    }

    try {
      responder(res, 200, { ideias: await promessa, origem: 'ia' }, cors)
    } catch (erro) {
      log(`agente falhou: ${erro instanceof Error ? erro.message : String(erro)}`)
      throw new ErroHttp(503, 'A IA não respondeu. Use as ideias prontas.')
    }
  }

  const servidor = http.createServer(async (req, res) => {
    const url = new URL(req.url ?? '/', 'http://localhost')
    const origem = typeof req.headers.origin === 'string' ? req.headers.origin.replace(/\/$/, '') : ''
    const origemOk = origem !== '' && origens.has(origem)
    const cors: Record<string, string> = origemOk ? { 'Access-Control-Allow-Origin': origem, Vary: 'Origin' } : { Vary: 'Origin' }

    try {
      if (url.pathname === '/saude' && req.method === 'GET') {
        responder(res, 200, { ok: true })
        return
      }
      if (url.pathname !== '/decoracao') throw new ErroHttp(404, 'Rota não encontrada.')

      if (req.method === 'OPTIONS') {
        if (!origemOk) throw new ErroHttp(403, 'Origem não permitida.')
        const extras: Record<string, string> = {
          ...cors,
          'Access-Control-Allow-Methods': 'POST',
          'Access-Control-Allow-Headers': 'Content-Type',
          'Access-Control-Max-Age': '600',
        }
        // Chrome: site público (https) chamando o worker na rede local precisa desta permissão extra.
        if (req.headers['access-control-request-private-network'] === 'true') extras['Access-Control-Allow-Private-Network'] = 'true'
        res.writeHead(204, extras)
        res.end()
        return
      }
      if (req.method !== 'POST') {
        responder(res, 405, { erro: 'Use POST.' }, { ...cors, Allow: 'POST, OPTIONS' })
        return
      }
      // Não é autenticação (dá para forjar fora do navegador), mas barra o uso casual da URL.
      if (!origemOk) throw new ErroHttp(403, 'Origem não permitida.')
      await decoracao(req, res, cors)
    } catch (erro) {
      if (erro instanceof ErroHttp) {
        responder(res, erro.status, { erro: erro.message }, cors)
      } else {
        log(`erro inesperado: ${erro instanceof Error ? erro.message : String(erro)}`)
        responder(res, 500, { erro: 'Erro interno.' }, cors)
      }
    }
  })
  // Conexões lentas de propósito não prendem o servidor.
  servidor.requestTimeout = 30_000
  servidor.headersTimeout = 10_000
  return servidor
}
