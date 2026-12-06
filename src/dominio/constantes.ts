/**
 * Constantes e textos das festas, sem zod. Ficam separados de tipos.ts (schemas) para a página inicial
 * não carregar o zod: ele só baixa nas páginas que validam dados. Sem imports relativos, porque o
 * worker (Node puro) também importa este arquivo.
 */
/** Tipos de festa oferecidos no passo 1. A ordem é a ordem de exibição. */
export const TIPOS_FESTA = [
  'aniversario',
  'churrasco',
  'infantil',
  'casamento',
  'quinze',
  'cha_bebe',
  'confraternizacao',
  'outra',
] as const

export type TipoFesta = (typeof TIPOS_FESTA)[number]

export const NOME_TIPO: Record<TipoFesta, string> = {
  aniversario: 'Aniversário',
  churrasco: 'Churrasco',
  infantil: 'Festa infantil',
  casamento: 'Casamento',
  quinze: '15 anos',
  cha_bebe: 'Chá de bebê',
  confraternizacao: 'Confraternização',
  outra: 'Outra festa',
}

/** Usado em frases como "Seu churrasco para 40 pessoas". */
export const ARTIGO_TIPO: Record<TipoFesta, string> = {
  aniversario: 'Seu aniversário',
  churrasco: 'Seu churrasco',
  infantil: 'Sua festa infantil',
  casamento: 'Seu casamento',
  quinze: 'Sua festa de 15 anos',
  cha_bebe: 'Seu chá de bebê',
  confraternizacao: 'Sua confraternização',
  outra: 'Sua festa',
}

/** Festas em que, por padrão, se considera bebida alcoólica para adultos. */
export const ALCOOL_PADRAO: Record<TipoFesta, boolean> = {
  aniversario: true,
  churrasco: true,
  infantil: false,
  casamento: true,
  quinze: false,
  cha_bebe: false,
  confraternizacao: true,
  outra: true,
}

export const DURACOES = [3, 4, 5, 6] as const
export type Duracao = (typeof DURACOES)[number]

export const ESPACOS = ['salao', 'externa', 'restaurante', 'casa'] as const
export type Espaco = (typeof ESPACOS)[number]

export const NOME_ESPACO: Record<Espaco, string> = {
  salao: 'Salão de festas',
  externa: 'Área externa',
  restaurante: 'Restaurante ou bar',
  casa: 'Em casa',
}

/**
 * Sem limite de negócio para convidados (decisão de 2026-12-06): o teto é só técnico e igual ao maior número
 * que cabe nos campos de 7 dígitos. Ele continua validado porque um link compartilhado pode ser adulterado.
 */
export const MAX_CONVIDADOS = 9_999_999
export const MAX_ORCAMENTO = 10_000_000

export const totalConvidados = (r: { adultos: number; criancas: number }) => r.adultos + r.criancas

/** "Seu churrasco para 40 pessoas". */
export function tituloDoPlano(r: { tipo: TipoFesta; adultos: number; criancas: number }): string {
  const n = totalConvidados(r)
  return `${ARTIGO_TIPO[r.tipo]} para ${n.toLocaleString('pt-BR')} ${n === 1 ? 'pessoa' : 'pessoas'}`
}

/** "do churrasco", "da festa infantil": para frases como "Apagar o plano do churrasco?". */
export function doTipo(tipo: TipoFesta): string {
  return ARTIGO_TIPO[tipo].replace(/^Seu /, 'do ').replace(/^Sua /, 'da ')
}

/** "sábado, 16/01". Meio-dia evita que o fuso volte a data um dia. */
export function formatarDataFesta(data: string): string {
  return new Date(`${data}T12:00:00`).toLocaleDateString('pt-BR', { weekday: 'long', day: '2-digit', month: '2-digit' })
}
