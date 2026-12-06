import type { TipoFesta } from './constantes'

/**
 * Médias de consumo por pessoa e preços médios estimados.
 *
 * Não existe norma oficial de consumo em festa no Brasil. As médias abaixo seguem a faixa mais
 * citada pelas calculadoras e guias brasileiros consultados em 2026-12-05 (Receiteria, Valor Final,
 * Calculadora Brasil, CalculaCentro, Guia da Semana): 10 salgados, 5 docinhos, 100 g de bolo e
 * 500 ml de refrigerante por adulto; no churrasco, cerca de 400 g de carne por adulto, 1 kg de
 * carvão por kg de carne e 2 pães de alho por pessoa.
 *
 * Os preços são estimativas de dezembro de 2026 (cento de salgados no Rio entre R$ 44 e R$ 70 em
 * apps de entrega, por exemplo). Servem para planejar, não como cotação: o site sempre avisa isso.
 */

export type Grupo = 'comida' | 'bebida' | 'apoio'
export type UnidadeBase = 'kg' | 'un' | 'L'

export interface Embalagem {
  /** Tamanho de uma embalagem na unidade base (ex.: 2 para garrafa de 2 L). */
  tamanho: number
  singular: string
  plural: string
  /** Agrupa embalagens em lotes na hora de comprar (ex.: fardo de 12 latas). */
  lote?: { tamanho: number; nome: string }
}

export interface Insumo {
  id: string
  nome: string
  grupo: Grupo
  unidade: UnidadeBase
  /** Preço médio estimado por unidade base, em reais. */
  preco: number
  /** Arredondamento para cima na unidade base quando não há embalagem (ex.: 0,5 kg, 25 un). */
  passo: number
  embalagem?: Embalagem
  /** Consumo cresce com a duração da festa. */
  escalaDuracao: boolean
  /** Só entra quando a festa tem bebida alcoólica. */
  alcoolico?: boolean
}

export const INSUMOS = {
  carne: { id: 'carne', nome: 'Carne (cortes para churrasco)', grupo: 'comida', unidade: 'kg', preco: 55, passo: 0.5, escalaDuracao: true },
  linguica: { id: 'linguica', nome: 'Linguiça', grupo: 'comida', unidade: 'kg', preco: 28, passo: 0.5, escalaDuracao: true },
  paoDeAlho: { id: 'paoDeAlho', nome: 'Pão de alho', grupo: 'comida', unidade: 'un', preco: 2.8, passo: 5, escalaDuracao: false },
  acompanhamentos: { id: 'acompanhamentos', nome: 'Acompanhamentos (farofa, vinagrete, arroz)', grupo: 'comida', unidade: 'kg', preco: 18, passo: 0.5, escalaDuracao: false },
  salgados: { id: 'salgados', nome: 'Salgados', grupo: 'comida', unidade: 'un', preco: 0.65, passo: 25, escalaDuracao: true },
  docinhos: { id: 'docinhos', nome: 'Docinhos', grupo: 'comida', unidade: 'un', preco: 1, passo: 25, escalaDuracao: false },
  bolo: { id: 'bolo', nome: 'Bolo', grupo: 'comida', unidade: 'kg', preco: 90, passo: 0.5, escalaDuracao: false },
  refrigerante: {
    id: 'refrigerante', nome: 'Refrigerante', grupo: 'bebida', unidade: 'L', preco: 5.5, passo: 2, escalaDuracao: true,
    embalagem: { tamanho: 2, singular: 'garrafa de 2 L', plural: 'garrafas de 2 L' },
  },
  suco: {
    id: 'suco', nome: 'Suco', grupo: 'bebida', unidade: 'L', preco: 9, passo: 1, escalaDuracao: true,
    embalagem: { tamanho: 1, singular: 'caixa de 1 L', plural: 'caixas de 1 L' },
  },
  agua: {
    id: 'agua', nome: 'Água', grupo: 'bebida', unidade: 'L', preco: 2.5, passo: 1.5, escalaDuracao: true,
    embalagem: { tamanho: 1.5, singular: 'garrafa de 1,5 L', plural: 'garrafas de 1,5 L' },
  },
  cerveja: {
    id: 'cerveja', nome: 'Cerveja', grupo: 'bebida', unidade: 'L', preco: 12, passo: 0.35, escalaDuracao: true, alcoolico: true,
    embalagem: { tamanho: 0.35, singular: 'lata de 350 ml', plural: 'latas de 350 ml', lote: { tamanho: 12, nome: 'fardo' } },
  },
  espumante: {
    id: 'espumante', nome: 'Espumante (brinde)', grupo: 'bebida', unidade: 'L', preco: 60, passo: 0.75, escalaDuracao: false, alcoolico: true,
    embalagem: { tamanho: 0.75, singular: 'garrafa de 750 ml', plural: 'garrafas de 750 ml' },
  },
  gelo: {
    id: 'gelo', nome: 'Gelo', grupo: 'apoio', unidade: 'kg', preco: 2.2, passo: 5, escalaDuracao: false,
    embalagem: { tamanho: 5, singular: 'saco de 5 kg', plural: 'sacos de 5 kg' },
  },
  carvao: {
    id: 'carvao', nome: 'Carvão', grupo: 'apoio', unidade: 'kg', preco: 8, passo: 5, escalaDuracao: false,
    embalagem: { tamanho: 5, singular: 'saco de 5 kg', plural: 'sacos de 5 kg' },
  },
  descartaveis: { id: 'descartaveis', nome: 'Descartáveis (prato, copo, talher e guardanapo)', grupo: 'apoio', unidade: 'un', preco: 2.5, passo: 10, escalaDuracao: false },
} as const satisfies Record<string, Insumo>

export type IdInsumo = keyof typeof INSUMOS

/** Consumo por pessoa numa festa de 4 horas: [adulto, criança até 12 anos], na unidade base. */
export type Cardapio = Partial<Record<IdInsumo, readonly [number, number]>>

const DOCES_FESTA = { docinhos: [5, 7], bolo: [0.1, 0.08] } as const

export const CARDAPIOS: Record<TipoFesta, Cardapio> = {
  churrasco: {
    carne: [0.32, 0.16],
    linguica: [0.08, 0.04],
    paoDeAlho: [2, 1],
    acompanhamentos: [0.15, 0.1],
    refrigerante: [0.4, 0.6],
    agua: [0.5, 0.3],
    cerveja: [1.2, 0],
    gelo: [0.8, 0.4],
    descartaveis: [1, 1],
  },
  aniversario: {
    salgados: [10, 8],
    ...DOCES_FESTA,
    refrigerante: [0.5, 0.4],
    agua: [0.3, 0.2],
    cerveja: [0.7, 0],
    gelo: [0.4, 0.2],
    descartaveis: [1, 1],
  },
  infantil: {
    salgados: [10, 10],
    ...DOCES_FESTA,
    refrigerante: [0.5, 0.3],
    suco: [0.1, 0.4],
    agua: [0.3, 0.3],
    cerveja: [0.7, 0],
    gelo: [0.3, 0.3],
    descartaveis: [1, 1],
  },
  casamento: {
    salgados: [8, 6],
    docinhos: [6, 6],
    bolo: [0.1, 0.08],
    refrigerante: [0.5, 0.4],
    agua: [0.5, 0.3],
    cerveja: [1, 0],
    espumante: [0.15, 0],
    gelo: [0.6, 0.3],
  },
  quinze: {
    salgados: [8, 6],
    docinhos: [6, 6],
    bolo: [0.1, 0.08],
    refrigerante: [0.5, 0.4],
    agua: [0.5, 0.3],
    cerveja: [1, 0],
    espumante: [0.15, 0],
    gelo: [0.6, 0.3],
  },
  cha_bebe: {
    salgados: [10, 8],
    docinhos: [6, 6],
    bolo: [0.1, 0.08],
    refrigerante: [0.4, 0.3],
    suco: [0.3, 0.4],
    agua: [0.3, 0.3],
    cerveja: [0.7, 0],
    gelo: [0.3, 0.2],
    descartaveis: [1, 1],
  },
  confraternizacao: {
    salgados: [14, 8],
    docinhos: [3, 5],
    refrigerante: [0.5, 0.4],
    agua: [0.4, 0.3],
    cerveja: [1, 0],
    gelo: [0.6, 0.3],
    descartaveis: [1, 1],
  },
  outra: {
    salgados: [10, 8],
    ...DOCES_FESTA,
    refrigerante: [0.5, 0.4],
    agua: [0.3, 0.2],
    cerveja: [0.7, 0],
    gelo: [0.4, 0.2],
    descartaveis: [1, 1],
  },
}

/** Festas grandes em que o jantar costuma vir de um buffet contratado (custo por pessoa). */
export const BUFFET_POR_PESSOA: Partial<Record<TipoFesta, readonly [number, number]>> = {
  casamento: [150, 75],
  quinze: [120, 60],
}

/** Fator de consumo pela duração (base: 4 horas). */
export const FATOR_DURACAO: Record<3 | 4 | 5 | 6, number> = { 3: 0.85, 4: 1, 5: 1.15, 6: 1.3 }

/** Margem de segurança sobre as quantidades, para não faltar. */
export const MARGEM_SEGURANCA = 0.1

/** Carvão por kg de carne e linguiça. */
export const CARVAO_POR_KG_CARNE = 1

/** Decoração: valor base mais um valor por convidado, em reais. */
export const DECORACAO: Record<TipoFesta, { base: number; porPessoa: number }> = {
  churrasco: { base: 150, porPessoa: 2 },
  aniversario: { base: 250, porPessoa: 4 },
  infantil: { base: 400, porPessoa: 6 },
  casamento: { base: 2500, porPessoa: 25 },
  quinze: { base: 1800, porPessoa: 18 },
  cha_bebe: { base: 300, porPessoa: 5 },
  confraternizacao: { base: 200, porPessoa: 3 },
  outra: { base: 250, porPessoa: 4 },
}

/** Aluguel estimado do espaço quando a pessoa pede sugestões: valor base mais um valor por convidado. */
export const ALUGUEL_ESPACO = {
  salao: { base: 900, porPessoa: 12 },
  externa: { base: 600, porPessoa: 8 },
  restaurante: { base: 0, porPessoa: 0 },
  casa: { base: 0, porPessoa: 0 },
} as const

/** Festas grandes pedem salões maiores. */
export const FATOR_SALAO_GRANDE: Partial<Record<TipoFesta, number>> = { casamento: 2.5, quinze: 2 }

/** Reserva para imprevistos sobre o subtotal. */
export const IMPREVISTOS = 0.08
