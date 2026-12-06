import { config, z } from 'zod'
import type { Fornecedor } from './osm'

// Antes de criar qualquer schema: o zod decide na construção se compila com new Function (ver dominio/tipos.ts).
config({ jitless: true })

/**
 * Cache dos fornecedores no navegador, com validade. Poupa o Overpass e o Nominatim (que limitam pedidos)
 * e deixa o plano abrir na hora quando a pessoa volta. Só guarda dados públicos do mapa, nunca o plano.
 */
const PREFIXO = 'festejo:fornecedores:v1:'
export const VALIDADE_MS = 24 * 60 * 60 * 1000

const FornecedorSchema = z.object({
  id: z.string(),
  nome: z.string(),
  categoria: z.enum(['saloes', 'buffets', 'acougues', 'confeitarias', 'festa', 'bebidas', 'mercados']),
  lat: z.number(),
  lon: z.number(),
  distanciaM: z.number(),
  endereco: z.string().optional(),
  telefone: z.string().optional(),
  site: z.string().optional(),
})
const EntradaSchema = z.object({ salvoEm: z.number(), lista: z.array(FornecedorSchema) })

function armazem(): Storage | null {
  try {
    return typeof window !== 'undefined' ? window.localStorage : null
  } catch {
    // Safari no modo privado e navegadores com cookies bloqueados lançam erro ao acessar o localStorage.
    return null
  }
}

export function lerCache(chave: string, agora = Date.now()): Fornecedor[] | null {
  const a = armazem()
  if (!a) return null
  try {
    const bruto = a.getItem(PREFIXO + chave)
    if (!bruto) return null
    const entrada = EntradaSchema.safeParse(JSON.parse(bruto))
    if (!entrada.success || agora - entrada.data.salvoEm > VALIDADE_MS || entrada.data.salvoEm > agora) {
      a.removeItem(PREFIXO + chave)
      return null
    }
    return entrada.data.lista
  } catch {
    return null
  }
}

export function gravarCache(chave: string, lista: Fornecedor[], agora = Date.now()): void {
  // Lista vazia não vira cache: pode ter sido só uma falha parcial do servidor.
  if (!lista.length) return
  try {
    armazem()?.setItem(PREFIXO + chave, JSON.stringify({ salvoEm: agora, lista }))
  } catch {
    // Cota cheia: seguimos sem cache.
  }
}

export function limparCache(): void {
  const a = armazem()
  if (!a) return
  try {
    for (const k of Object.keys(a)) if (k.startsWith(PREFIXO)) a.removeItem(k)
  } catch {
    // sem acesso ao armazenamento: nada a limpar
  }
}
