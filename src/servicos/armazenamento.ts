import { z } from 'zod'
import { IdeiaSchema } from '../dominio/decoracao'
import { CoordenadasSchema, RespostasSchema, type Coordenadas, type Respostas } from '../dominio/tipos'

/**
 * Planos salvos no navegador (localStorage). Nada vai para servidor nosso.
 * Tudo que é lido passa pelo zod: dado antigo, corrompido ou editado à mão é ignorado sem quebrar a página.
 */

const CHAVE_PLANOS = 'festejo:planos:v1'
const CHAVE_RASCUNHO = 'festejo:rascunho:v1'
const MAX_PLANOS = 50

export const PlanoSalvoSchema = z.object({
  id: z.string().regex(/^[a-z0-9-]{8,40}$/),
  criadoEm: z.string(),
  atualizadoEm: z.string(),
  respostas: RespostasSchema,
  feitos: z.array(z.string().max(80)).max(100).default([]),
  coordenadas: CoordenadasSchema.optional(),
  decoracao: z.array(IdeiaSchema).max(5).optional(),
  decoracaoOrigem: z.enum(['ia', 'reserva']).optional(),
})

export type PlanoSalvo = z.infer<typeof PlanoSalvoSchema>

function armazenamento(): Storage | null {
  try {
    return typeof window !== 'undefined' ? window.localStorage : null
  } catch {
    // Safari no modo privado e navegadores com cookies bloqueados lançam erro ao acessar o localStorage.
    return null
  }
}

function lerJson(chave: string): unknown {
  const s = armazenamento()
  if (!s) return null
  try {
    const bruto = s.getItem(chave)
    return bruto ? JSON.parse(bruto) : null
  } catch {
    return null
  }
}

function gravarJson(chave: string, valor: unknown): boolean {
  const s = armazenamento()
  if (!s) return false
  try {
    s.setItem(chave, JSON.stringify(valor))
    return true
  } catch {
    // Cota cheia ou armazenamento bloqueado.
    return false
  }
}

export function listarPlanos(): PlanoSalvo[] {
  const bruto = lerJson(CHAVE_PLANOS)
  if (!Array.isArray(bruto)) return []
  return bruto
    .map((p) => PlanoSalvoSchema.safeParse(p))
    .filter((r) => r.success)
    .map((r) => r.data)
    .sort((a, b) => b.atualizadoEm.localeCompare(a.atualizadoEm))
}

export function lerPlano(id: string): PlanoSalvo | null {
  return listarPlanos().find((p) => p.id === id) ?? null
}

export function novoId(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) return crypto.randomUUID()
  return `p-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`
}

/** Salva (cria ou atualiza). Devolve false quando o navegador não deixa gravar. */
export function salvarPlano(plano: PlanoSalvo): boolean {
  const valido = PlanoSalvoSchema.parse(plano)
  const outros = listarPlanos().filter((p) => p.id !== valido.id)
  return gravarJson(CHAVE_PLANOS, [valido, ...outros].slice(0, MAX_PLANOS))
}

export function criarPlano(respostas: Respostas, coordenadas?: Coordenadas): PlanoSalvo {
  const agora = new Date().toISOString()
  return { id: novoId(), criadoEm: agora, atualizadoEm: agora, respostas, feitos: [], coordenadas }
}

export function apagarPlano(id: string): boolean {
  return gravarJson(CHAVE_PLANOS, listarPlanos().filter((p) => p.id !== id))
}

/** Rascunho do passo a passo: as respostas parciais sobrevivem a um recarregamento. */
export const RascunhoSchema = z.object({
  passo: z.number().int().min(1).max(4),
  dados: z.record(z.string(), z.unknown()),
})
export type Rascunho = z.infer<typeof RascunhoSchema>

export function lerRascunho(): Rascunho | null {
  const r = RascunhoSchema.safeParse(lerJson(CHAVE_RASCUNHO))
  return r.success ? r.data : null
}

export function salvarRascunho(r: Rascunho): void {
  gravarJson(CHAVE_RASCUNHO, r)
}

export function apagarRascunho(): void {
  try {
    armazenamento()?.removeItem(CHAVE_RASCUNHO)
  } catch {
    // Sem armazenamento disponível: nada a apagar.
  }
}
