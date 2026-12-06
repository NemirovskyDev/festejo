import {
  ALUGUEL_ESPACO,
  BUFFET_POR_PESSOA,
  CARDAPIOS,
  CARVAO_POR_KG_CARNE,
  DECORACAO,
  FATOR_DURACAO,
  FATOR_SALAO_GRANDE,
  IMPREVISTOS,
  INSUMOS,
  MARGEM_SEGURANCA,
  type Grupo,
  type IdInsumo,
  type Insumo,
  type UnidadeBase,
} from './insumos'
import { totalConvidados, type TipoFesta } from './constantes'
import type { Respostas } from './tipos'

export interface ItemCompra {
  id: IdInsumo
  nome: string
  grupo: Grupo
  /** Quantidade a comprar na unidade base, já arredondada para embalagens. */
  quantidade: number
  unidade: UnidadeBase
  /** Texto pronto para mostrar, por exemplo "17,5 kg" ou "12 garrafas de 2 L". */
  texto: string
  /** Detalhe opcional, por exemplo "8 fardos de 12". */
  detalhe?: string
  custo: number
}

export interface Servico {
  id: string
  nome: string
  detalhe: string
  custo: number
}

export type Categoria = 'comida' | 'bebida' | 'local' | 'decoracao' | 'extras'

export const NOME_CATEGORIA: Record<Categoria, string> = {
  comida: 'Comida',
  bebida: 'Bebida',
  local: 'Local',
  decoracao: 'Decoração',
  extras: 'Extras e imprevistos',
}

export interface Orcamento {
  categorias: Record<Categoria, number>
  total: number
  /** Orçamento informado pela pessoa (ausente quando ela pediu uma estimativa). */
  informado?: number
  /** informado - total. Negativo quando falta dinheiro. */
  diferenca?: number
  situacao: 'estimativa' | 'cabe' | 'apertado' | 'falta'
  observacoes: string[]
}

export interface Calculo {
  convidados: number
  itens: ItemCompra[]
  servicos: Servico[]
  orcamento: Orcamento
  dicasEconomia: string[]
}

const formatoNumero = (n: number, casas = 0) =>
  n.toLocaleString('pt-BR', { minimumFractionDigits: casas, maximumFractionDigits: casas })

/** Arredonda para cima em múltiplos de `passo`, sem os resíduos de ponto flutuante (0,1 + 0,2). */
export function arredondarParaCima(valor: number, passo: number): number {
  if (valor <= 0) return 0
  const multiplos = Math.ceil(Number((valor / passo).toFixed(6)))
  return Number((multiplos * passo).toFixed(4))
}

export const formatarReais = (valor: number) =>
  valor.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0, minimumFractionDigits: 0 })

function textoQuantidade(insumo: Insumo, quantidade: number): { texto: string; detalhe?: string } {
  if ('embalagem' in insumo && insumo.embalagem) {
    const e = insumo.embalagem
    const n = Math.round(quantidade / e.tamanho)
    const texto = `${formatoNumero(n)} ${n === 1 ? e.singular : e.plural}`
    if (e.lote && n >= e.lote.tamanho) {
      const lotes = Math.floor(n / e.lote.tamanho)
      const sobra = n - lotes * e.lote.tamanho
      const base = `${lotes} ${lotes === 1 ? e.lote.nome : `${e.lote.nome}s`} de ${e.lote.tamanho}`
      return { texto, detalhe: sobra ? `${base} + ${sobra} avulsa${sobra === 1 ? '' : 's'}` : base }
    }
    return { texto }
  }
  if (insumo.unidade === 'kg') return { texto: `${formatoNumero(quantidade, Number.isInteger(quantidade) ? 0 : 1)} kg` }
  if (insumo.unidade === 'L') return { texto: `${formatoNumero(quantidade, Number.isInteger(quantidade) ? 0 : 1)} L` }
  return { texto: `${formatoNumero(quantidade)} unidades` }
}

function montarItem(id: IdInsumo, necessidade: number): ItemCompra | null {
  const insumo: Insumo = INSUMOS[id]
  if (necessidade <= 0) return null
  const passo = insumo.embalagem?.tamanho ?? insumo.passo
  const quantidade = arredondarParaCima(necessidade, passo)
  const { texto, detalhe } = textoQuantidade(insumo, quantidade)
  return {
    id,
    nome: insumo.nome,
    grupo: insumo.grupo,
    quantidade,
    unidade: insumo.unidade,
    texto,
    detalhe,
    custo: Math.round(quantidade * insumo.preco),
  }
}

/** Lista de compras: consumo médio por pessoa x convidados x duração, mais a margem de segurança. */
export function calcularItens(r: Respostas): ItemCompra[] {
  const cardapio = CARDAPIOS[r.tipo]
  const fatorDuracao = FATOR_DURACAO[r.duracao]
  const itens: ItemCompra[] = []
  let kgCarne = 0

  for (const [id, porPessoa] of Object.entries(cardapio) as [IdInsumo, readonly [number, number]][]) {
    const insumo: Insumo = INSUMOS[id]
    if (insumo.alcoolico && !r.alcool) continue
    const [adulto, crianca] = porPessoa
    const base = r.adultos * adulto + r.criancas * crianca
    const necessidade = base * (insumo.escalaDuracao ? fatorDuracao : 1) * (1 + MARGEM_SEGURANCA)
    const item = montarItem(id, necessidade)
    if (!item) continue
    if (id === 'carne' || id === 'linguica') kgCarne += item.quantidade
    itens.push(item)
  }

  if (kgCarne > 0) {
    const carvao = montarItem('carvao', kgCarne * CARVAO_POR_KG_CARNE)
    if (carvao) itens.push(carvao)
  }
  return itens
}

export function calcularServicos(r: Respostas): Servico[] {
  const buffet = BUFFET_POR_PESSOA[r.tipo]
  if (!buffet) return []
  const [adulto, crianca] = buffet
  return [
    {
      id: 'buffet',
      nome: 'Buffet completo (jantar)',
      detalhe: `${formatarReais(adulto)} por adulto e ${formatarReais(crianca)} por criança, em média`,
      custo: Math.round(r.adultos * adulto + r.criancas * crianca),
    },
  ]
}

function custoLocal(r: Respostas, convidados: number): { custo: number; observacao?: string } {
  if (r.local.modo === 'tenho') {
    return { custo: 0, observacao: 'Não incluímos aluguel do espaço, porque você já tem o local.' }
  }
  const regra = ALUGUEL_ESPACO[r.local.espaco]
  if (r.local.espaco === 'casa') return { custo: 0, observacao: 'Festa em casa: sem custo de aluguel.' }
  if (r.local.espaco === 'restaurante') {
    return { custo: 0, observacao: 'Em restaurante ou bar, o espaço costuma sair pela consumação. Negocie antes.' }
  }
  const fator = r.local.espaco === 'salao' ? (FATOR_SALAO_GRANDE[r.tipo] ?? 1) : 1
  return { custo: Math.round((regra.base + regra.porPessoa * convidados) * fator) }
}

const DICAS_GERAIS = [
  'Compre bebidas e descartáveis em atacarejo: o fardo sai mais barato que a unidade.',
  'Peça orçamento a pelo menos três fornecedores antes de fechar.',
  'Faça parte da decoração com itens que você já tem em casa.',
]

const DICAS_POR_TIPO: Partial<Record<TipoFesta, string[]>> = {
  churrasco: ['Troque parte da carne por linguiça e frango, que custam menos por quilo.', 'Combine com cada convidado levar uma bebida.'],
  aniversario: ['Encomende salgados congelados e frite em casa: o cento sai mais barato.', 'Um bolo de 1 kg decorado mais um bolo de corte simples rende mais por menos.'],
  infantil: ['Escolha um tema com personagens genéricos: os itens licenciados custam mais.', 'Faça a festa à tarde: crianças comem menos salgados que no almoço.'],
  casamento: ['Casar numa sexta ou num domingo costuma baratear o espaço e o buffet.', 'Reduza a lista de convidados: cada pessoa a menos economiza o buffet inteiro dela.'],
  quinze: ['Feche espaço e buffet no mesmo lugar: o pacote costuma sair mais barato.', 'Troque o jantar completo por um coquetel reforçado.'],
  cha_bebe: ['Faça o chá em casa ou no salão do prédio.', 'Peça aos convidados fraldas no lugar de presentes caros.'],
  confraternizacao: ['Divida os custos entre os participantes com antecedência.', 'Prefira um bar com espaço reservado e consumação mínima.'],
}

export function calcularOrcamento(r: Respostas, itens: ItemCompra[], servicos: Servico[]): Orcamento {
  const convidados = totalConvidados(r)
  const soma = (g: Grupo) => itens.filter((i) => i.grupo === g).reduce((t, i) => t + i.custo, 0)
  const comida = soma('comida') + servicos.reduce((t, s) => t + s.custo, 0)
  const bebida = soma('bebida')
  const local = custoLocal(r, convidados)
  const regraDecoracao = DECORACAO[r.tipo]
  const decoracao = Math.round(regraDecoracao.base + regraDecoracao.porPessoa * convidados)
  const apoio = soma('apoio')
  const imprevistos = Math.round((comida + bebida + local.custo + decoracao + apoio) * IMPREVISTOS)
  const extras = apoio + imprevistos

  const categorias: Record<Categoria, number> = { comida, bebida, local: local.custo, decoracao, extras }
  const total = comida + bebida + local.custo + decoracao + extras
  const observacoes = [
    'Preços médios estimados para dezembro de 2026. Confirme na hora de comprar.',
    `Extras incluem gelo, carvão e descartáveis, quando a festa pede, e ${Math.round(IMPREVISTOS * 100)}% de reserva para imprevistos.`,
  ]
  if (local.observacao) observacoes.push(local.observacao)

  if (r.orcamento === undefined) {
    return { categorias, total, situacao: 'estimativa', observacoes }
  }
  const diferenca = r.orcamento - total
  // "Apertado": cabe, mas com folga menor que 10% do total.
  const situacao = diferenca < 0 ? 'falta' : diferenca < total * 0.1 ? 'apertado' : 'cabe'
  return { categorias, total, informado: r.orcamento, diferenca, situacao, observacoes }
}

export function calcularPlano(r: Respostas): Calculo {
  const itens = calcularItens(r)
  const servicos = calcularServicos(r)
  const orcamento = calcularOrcamento(r, itens, servicos)
  const dicasEconomia = [...(DICAS_POR_TIPO[r.tipo] ?? []), ...DICAS_GERAIS]
  return { convidados: totalConvidados(r), itens, servicos, orcamento, dicasEconomia }
}
