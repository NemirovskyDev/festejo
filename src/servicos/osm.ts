import { config, z } from 'zod'
import type { Coordenadas, TipoFesta } from '../dominio/tipos'
import { gravarCache, lerCache } from './cacheFornecedores.ts'

// Antes de criar qualquer schema: o zod decide na construção se compila com new Function (ver festa/tipos.ts).
config({ jitless: true })

/**
 * Busca de endereço (Nominatim) e de fornecedores reais (Overpass), ambos do OpenStreetMap.
 * Política de uso do Nominatim: no máximo 1 requisição por segundo e sem autocompletar,
 * por isso o endereço só é buscado quando a pessoa avança o passo, e as coordenadas ficam salvas no plano.
 */

const NOMINATIM = 'https://nominatim.openstreetmap.org/search'
/**
 * Servidores públicos do Overpass, na ordem de tentativa. O principal às vezes devolve 502/504 em horário
 * de pico; os espelhos rodam a mesma API sobre os mesmos dados do OpenStreetMap.
 */
export const SERVIDORES_OVERPASS = [
  'https://overpass-api.de/api/interpreter',
  'https://overpass.private.coffee/api/interpreter',
  'https://overpass.kumi.systems/api/interpreter',
] as const
const TEMPO_LIMITE_MS = 15_000

export class ErroMapa extends Error {
  readonly tipo: 'nao-encontrado' | 'rede' | 'servico'
  constructor(tipo: 'nao-encontrado' | 'rede' | 'servico', mensagem: string) {
    super(mensagem)
    this.tipo = tipo
  }
}

async function buscarComLimite(url: string, init: RequestInit = {}, sinal?: AbortSignal, tempoMs = TEMPO_LIMITE_MS): Promise<Response> {
  const controle = new AbortController()
  const relogio = setTimeout(() => controle.abort(), tempoMs)
  sinal?.addEventListener('abort', () => controle.abort(), { once: true })
  try {
    const resposta = await fetch(url, { ...init, signal: controle.signal })
    if (!resposta.ok) throw new ErroMapa('servico', `O mapa respondeu com erro ${resposta.status}.`)
    return resposta
  } catch (erro) {
    if (erro instanceof ErroMapa) throw erro
    throw new ErroMapa('rede', 'Não foi possível falar com o mapa agora.')
  } finally {
    clearTimeout(relogio)
  }
}

const ResultadoNominatimSchema = z.array(
  z.object({ lat: z.string(), lon: z.string(), display_name: z.string() }),
)

export async function geocodificar(endereco: string, sinal?: AbortSignal): Promise<Coordenadas> {
  const params = new URLSearchParams({ q: endereco, format: 'jsonv2', countrycodes: 'br', limit: '1', 'accept-language': 'pt-BR' })
  const resposta = await buscarComLimite(`${NOMINATIM}?${params}`, { headers: { Accept: 'application/json' } }, sinal)
  const dados = ResultadoNominatimSchema.safeParse(await resposta.json())
  if (!dados.success) throw new ErroMapa('servico', 'O mapa devolveu uma resposta inesperada.')
  const primeiro = dados.data[0]
  if (!primeiro) throw new ErroMapa('nao-encontrado', 'Não encontramos esse endereço.')
  const lat = Number(primeiro.lat)
  const lon = Number(primeiro.lon)
  if (!Number.isFinite(lat) || !Number.isFinite(lon)) throw new ErroMapa('servico', 'Coordenadas inválidas.')
  return { lat, lon, rotulo: primeiro.display_name.slice(0, 300) }
}

export type CategoriaFornecedor = 'saloes' | 'buffets' | 'acougues' | 'confeitarias' | 'festa' | 'bebidas' | 'mercados'

export const NOME_CATEGORIA_FORNECEDOR: Record<CategoriaFornecedor, string> = {
  saloes: 'Salões e espaços',
  buffets: 'Buffets',
  acougues: 'Açougues',
  confeitarias: 'Confeitarias',
  festa: 'Lojas de festa',
  bebidas: 'Bebidas',
  mercados: 'Mercados',
}

/** Etiquetas do OpenStreetMap de cada categoria. */
const ETIQUETAS: Record<CategoriaFornecedor, [string, string][]> = {
  saloes: [['amenity', 'events_venue'], ['amenity', 'community_centre']],
  buffets: [['craft', 'caterer'], ['shop', 'catering']],
  acougues: [['shop', 'butcher']],
  confeitarias: [['shop', 'confectionery'], ['shop', 'pastry'], ['shop', 'bakery']],
  festa: [['shop', 'party']],
  bebidas: [['shop', 'beverages'], ['shop', 'alcohol']],
  mercados: [['shop', 'supermarket'], ['shop', 'wholesale']],
}

/** Categorias que fazem sentido para cada tipo de festa, na ordem de importância. */
export const CATEGORIAS_POR_TIPO: Record<TipoFesta, CategoriaFornecedor[]> = {
  churrasco: ['acougues', 'bebidas', 'mercados', 'festa'],
  aniversario: ['confeitarias', 'festa', 'buffets', 'saloes', 'bebidas'],
  infantil: ['festa', 'confeitarias', 'saloes', 'buffets'],
  casamento: ['saloes', 'buffets', 'confeitarias', 'bebidas'],
  quinze: ['saloes', 'buffets', 'confeitarias', 'festa'],
  cha_bebe: ['confeitarias', 'festa', 'buffets'],
  confraternizacao: ['saloes', 'buffets', 'bebidas', 'mercados'],
  outra: ['festa', 'confeitarias', 'buffets', 'saloes', 'mercados'],
}

export interface Fornecedor {
  id: string
  nome: string
  categoria: CategoriaFornecedor
  lat: number
  lon: number
  distanciaM: number
  endereco?: string
  telefone?: string
  site?: string
}

/** Distância em metros entre dois pontos (fórmula de haversine). */
export function distanciaMetros(a: { lat: number; lon: number }, b: { lat: number; lon: number }): number {
  const R = 6_371_000
  const rad = (g: number) => (g * Math.PI) / 180
  const dLat = rad(b.lat - a.lat)
  const dLon = rad(b.lon - a.lon)
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLon / 2) ** 2
  return 2 * R * Math.asin(Math.sqrt(h))
}

export function montarConsultaOverpass(centro: { lat: number; lon: number }, raioM: number, categorias: CategoriaFornecedor[]): string {
  const raio = Math.round(Math.min(Math.max(raioM, 200), 10_000))
  const lat = centro.lat.toFixed(6)
  const lon = centro.lon.toFixed(6)
  const filtros = categorias
    .flatMap((c) => ETIQUETAS[c])
    .map(([k, v]) => `nwr["${k}"="${v}"]["name"](around:${raio},${lat},${lon});`)
    .join('')
  return `[out:json][timeout:20];(${filtros});out center 80;`
}

const ElementoSchema = z.object({
  type: z.string(),
  id: z.number(),
  lat: z.number().optional(),
  lon: z.number().optional(),
  center: z.object({ lat: z.number(), lon: z.number() }).optional(),
  tags: z.record(z.string(), z.string()).optional(),
})
const RespostaOverpassSchema = z.object({ elements: z.array(z.unknown()) })

function categoriaDas(tags: Record<string, string>): CategoriaFornecedor | null {
  for (const [categoria, pares] of Object.entries(ETIQUETAS) as [CategoriaFornecedor, [string, string][]][]) {
    if (pares.some(([k, v]) => tags[k] === v)) return categoria
  }
  return null
}

/** Só aceita links http(s): a etiqueta "website" do mapa é texto livre de terceiros. */
function siteSeguro(valor: string | undefined): string | undefined {
  if (!valor) return undefined
  try {
    const url = new URL(valor.startsWith('http') ? valor : `https://${valor}`)
    return url.protocol === 'https:' || url.protocol === 'http:' ? url.toString() : undefined
  } catch {
    return undefined
  }
}

/** Monta um fornecedor a partir das etiquetas do OpenStreetMap (as mesmas no Overpass e no Nominatim). */
function montarFornecedor(
  id: string,
  t: Record<string, string>,
  lat: number,
  lon: number,
  centro: { lat: number; lon: number },
): Fornecedor | null {
  const categoria = categoriaDas(t)
  const nome = t.name?.trim().slice(0, 120)
  if (!categoria || !nome) return null
  const rua = [t['addr:street'], t['addr:housenumber']].filter(Boolean).join(', ')
  return {
    id,
    nome,
    categoria,
    lat,
    lon,
    distanciaM: Math.round(distanciaMetros(centro, { lat, lon })),
    endereco: [rua, t['addr:suburb']].filter(Boolean).join(' · ').slice(0, 160) || undefined,
    telefone: (t.phone ?? t['contact:phone'])?.slice(0, 40),
    site: siteSeguro(t.website ?? t['contact:website']),
  }
}

/** Converte a resposta do Overpass em fornecedores, sem duplicados, do mais perto ao mais longe. */
export function interpretarOverpass(json: unknown, centro: { lat: number; lon: number }): Fornecedor[] {
  const dados = RespostaOverpassSchema.safeParse(json)
  if (!dados.success) throw new ErroMapa('servico', 'O mapa devolveu uma resposta inesperada.')
  const vistos = new Set<string>()
  const lista: Fornecedor[] = []
  for (const bruto of dados.data.elements) {
    const e = ElementoSchema.safeParse(bruto)
    if (!e.success || !e.data.tags?.name) continue
    const lat = e.data.lat ?? e.data.center?.lat
    const lon = e.data.lon ?? e.data.center?.lon
    if (lat === undefined || lon === undefined) continue
    const f = montarFornecedor(`${e.data.type}/${e.data.id}`, e.data.tags, lat, lon, centro)
    if (!f) continue
    const chave = `${f.nome.toLowerCase()}|${f.categoria}`
    if (vistos.has(chave)) continue
    vistos.add(chave)
    lista.push(f)
  }
  return lista.sort((a, b) => a.distanciaM - b.distanciaM)
}

const NominatimLugarSchema = z.object({
  osm_type: z.string(),
  osm_id: z.number(),
  lat: z.string(),
  lon: z.string(),
  category: z.string(),
  type: z.string(),
  name: z.string().optional(),
  extratags: z.record(z.string(), z.string()).nullish(),
  address: z.record(z.string(), z.string()).nullish(),
})

/**
 * Converte a resposta do Nominatim (busca por etiqueta, ex.: `[shop=butcher]`) em fornecedores.
 * O Nominatim devolve uma caixa, não um círculo: aqui descartamos o que passa do raio.
 */
export function interpretarNominatim(json: unknown, centro: { lat: number; lon: number }, raioM: number): Fornecedor[] {
  if (!Array.isArray(json)) throw new ErroMapa('servico', 'O mapa devolveu uma resposta inesperada.')
  const lista: Fornecedor[] = []
  for (const bruto of json) {
    const l = NominatimLugarSchema.safeParse(bruto)
    if (!l.success) continue
    const lat = Number(l.data.lat)
    const lon = Number(l.data.lon)
    if (!Number.isFinite(lat) || !Number.isFinite(lon) || distanciaMetros(centro, { lat, lon }) > raioM) continue
    const a = l.data.address ?? {}
    const tags: Record<string, string> = {
      ...(l.data.extratags ?? {}),
      [l.data.category]: l.data.type,
      name: l.data.name ?? '',
      'addr:street': a.road ?? '',
      'addr:housenumber': a.house_number ?? '',
      'addr:suburb': a.suburb ?? '',
    }
    const f = montarFornecedor(`${l.data.osm_type}/${l.data.osm_id}`, tags, lat, lon, centro)
    if (f) lista.push(f)
  }
  return lista
}

const ESPERA_NOMINATIM_MS = 1100 // política do Nominatim: no máximo 1 requisição por segundo

const esperar = (ms: number, sinal?: AbortSignal) =>
  new Promise<void>((resolve) => {
    const t = setTimeout(resolve, ms)
    sinal?.addEventListener('abort', () => { clearTimeout(t); resolve() }, { once: true })
  })

/**
 * Reserva quando o Overpass não responde: o Nominatim também lê o OpenStreetMap e aceita busca por etiqueta.
 * Uma requisição por etiqueta, em fila (1 por segundo), por isso é mais lenta que o Overpass.
 */
export async function buscarFornecedoresNominatim(
  centro: { lat: number; lon: number },
  categorias: CategoriaFornecedor[],
  raioM: number,
  sinal?: AbortSignal,
): Promise<Fornecedor[]> {
  const raio = Math.round(Math.min(Math.max(raioM, 200), 10_000))
  const dLat = raio / 111_320
  const dLon = raio / (111_320 * Math.cos((centro.lat * Math.PI) / 180))
  const caixa = [centro.lon - dLon, centro.lat + dLat, centro.lon + dLon, centro.lat - dLat].map((n) => n.toFixed(5)).join(',')
  const vistos = new Set<string>()
  const lista: Fornecedor[] = []
  let falhas = 0
  const pares = categorias.flatMap((c) => ETIQUETAS[c])
  for (const [i, [k, v]] of pares.entries()) {
    if (sinal?.aborted) break
    if (i > 0) await esperar(ESPERA_NOMINATIM_MS, sinal)
    const params = new URLSearchParams({
      q: `[${k}=${v}]`, format: 'jsonv2', viewbox: caixa, bounded: '1', limit: '40',
      extratags: '1', addressdetails: '1', 'accept-language': 'pt-BR',
    })
    try {
      const resposta = await buscarComLimite(`${NOMINATIM}?${params}`, { headers: { Accept: 'application/json' } }, sinal, 10_000)
      for (const f of interpretarNominatim(await resposta.json().catch(() => null), centro, raio)) {
        const chave = `${f.nome.toLowerCase()}|${f.categoria}`
        if (vistos.has(chave)) continue
        vistos.add(chave)
        lista.push(f)
      }
    } catch {
      falhas++
    }
  }
  // Se todas as consultas falharam, é erro; se só algumas, entregamos o que veio (melhor que nada).
  if (falhas === pares.length) throw new ErroMapa('rede', 'Não foi possível falar com o mapa agora.')
  return lista.sort((a, b) => a.distanciaM - b.distanciaM)
}

/** Overpass: tenta os espelhos em sequência (429/5xx passam direto ao próximo, sem esperar). */
async function buscarOverpass(
  centro: { lat: number; lon: number },
  categorias: CategoriaFornecedor[],
  raioM: number,
  sinal?: AbortSignal,
): Promise<Fornecedor[]> {
  const consulta = montarConsultaOverpass(centro, raioM, categorias)
  let ultimoErro: ErroMapa = new ErroMapa('rede', 'Não foi possível falar com o mapa agora.')
  for (const servidor of SERVIDORES_OVERPASS) {
    if (sinal?.aborted) break
    try {
      // 8 s por servidor: no pior caso são ~24 s antes de passar para a reserva.
      const resposta = await buscarComLimite(servidor, { method: 'POST', body: new URLSearchParams({ data: consulta }) }, sinal, 8_000)
      // Servidor sobrecarregado às vezes responde 200 com uma página de erro em HTML: conta como falha e tenta o próximo.
      const json: unknown = await resposta.json().catch(() => null)
      return interpretarOverpass(json, centro)
    } catch (erro) {
      ultimoErro = erro instanceof ErroMapa ? erro : new ErroMapa('servico', 'O mapa devolveu uma resposta inesperada.')
    }
  }
  throw ultimoErro
}

/** Chave do cache: mesma região (≈11 m), mesmo raio e mesmas categorias. */
export const chaveDeBusca = (centro: { lat: number; lon: number }, categorias: CategoriaFornecedor[], raioM: number) =>
  `${centro.lat.toFixed(4)},${centro.lon.toFixed(4)},${raioM},${[...categorias].sort().join('+')}`

/** Cache (24 h) → Overpass (3 espelhos) → Nominatim. Só falha se as três fontes falharem. */
export async function buscarFornecedores(
  centro: { lat: number; lon: number },
  categorias: CategoriaFornecedor[],
  raioM: number,
  sinal?: AbortSignal,
): Promise<Fornecedor[]> {
  const chave = chaveDeBusca(centro, categorias, raioM)
  const guardado = lerCache(chave)
  if (guardado) return guardado
  let lista: Fornecedor[]
  try {
    lista = await buscarOverpass(centro, categorias, raioM, sinal)
  } catch (erro) {
    if (sinal?.aborted) throw erro
    lista = await buscarFornecedoresNominatim(centro, categorias, raioM, sinal)
  }
  gravarCache(chave, lista)
  return lista
}

export const formatarDistancia = (m: number) =>
  m < 1000 ? `${Math.round(m / 10) * 10} m` : `${(m / 1000).toLocaleString('pt-BR', { maximumFractionDigits: 1 })} km`

export const linkNoMapa = (f: Pick<Fornecedor, 'lat' | 'lon'>) =>
  `https://www.openstreetmap.org/?mlat=${f.lat.toFixed(6)}&mlon=${f.lon.toFixed(6)}#map=18/${f.lat.toFixed(6)}/${f.lon.toFixed(6)}`
