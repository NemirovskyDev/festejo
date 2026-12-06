import { describe, expect, it } from 'vitest'
import { arredondarParaCima, calcularPlano } from './calculo'
import { montarChecklist, dataDoPrazo } from './checklist'
import { IDEIAS_RESERVA, IdeiasSchema } from './decoracao'
import { MAX_CONVIDADOS } from './constantes'
import { CARDAPIOS } from './insumos'
import { RespostasSchema, TIPOS_FESTA, doTipo, formatarDataFesta, tituloDoPlano, type Respostas } from './tipos'

const base: Respostas = {
  tipo: 'churrasco',
  adultos: 40,
  criancas: 0,
  duracao: 4,
  alcool: true,
  local: { modo: 'tenho', endereco: 'Botafogo, Rio de Janeiro' },
}

const item = (r: Respostas, id: string) => calcularPlano(r).itens.find((i) => i.id === id)

describe('arredondarParaCima', () => {
  it('arredonda para o próximo múltiplo sem resíduo de ponto flutuante', () => {
    expect(arredondarParaCima(0.1 + 0.2, 0.1)).toBe(0.3)
    expect(arredondarParaCima(14.08, 0.5)).toBe(14.5)
    expect(arredondarParaCima(10, 5)).toBe(10)
    expect(arredondarParaCima(0, 5)).toBe(0)
  })
})

describe('calcularPlano: churrasco para 40 adultos', () => {
  it('calcula a carne com 320 g por adulto e 10% de margem, em múltiplos de 0,5 kg', () => {
    // 40 x 0,32 x 1,1 = 14,08 -> 14,5 kg
    expect(item(base, 'carne')?.quantidade).toBe(14.5)
    expect(item(base, 'carne')?.texto).toBe('14,5 kg')
  })

  it('calcula a cerveja em latas e mostra os fardos', () => {
    // 40 x 1,2 L x 1,1 = 52,8 L -> 151 latas de 350 ml
    const cerveja = item(base, 'cerveja')
    expect(cerveja?.texto).toBe('151 latas de 350 ml')
    expect(cerveja?.detalhe).toBe('12 fardos de 12 + 7 avulsas')
  })

  it('inclui carvão proporcional à carne e à linguiça', () => {
    const carne = item(base, 'carne')!.quantidade
    const linguica = item(base, 'linguica')!.quantidade
    const carvao = item(base, 'carvao')!
    expect(carvao.quantidade).toBeGreaterThanOrEqual(carne + linguica)
    expect(carvao.quantidade % 5).toBe(0)
  })

  it('soma as categorias no total do orçamento', () => {
    const { orcamento } = calcularPlano(base)
    const soma = Object.values(orcamento.categorias).reduce((t, v) => t + v, 0)
    expect(orcamento.total).toBe(soma)
    expect(orcamento.situacao).toBe('estimativa')
    expect(orcamento.categorias.local).toBe(0)
  })
})

describe('calcularPlano: regras', () => {
  it('cresce com a duração da festa', () => {
    const curta = item({ ...base, duracao: 3 }, 'carne')!.quantidade
    const longa = item({ ...base, duracao: 6 }, 'carne')!.quantidade
    expect(longa).toBeGreaterThan(curta)
  })

  it('crianças comem menos carne que adultos', () => {
    const adultos = item({ ...base, adultos: 20, criancas: 0 }, 'carne')!.quantidade
    const criancas = item({ ...base, adultos: 0, criancas: 20 }, 'carne')!.quantidade
    expect(criancas).toBeLessThan(adultos)
  })

  it('tira cerveja e espumante quando não há bebida alcoólica', () => {
    const r: Respostas = { ...base, tipo: 'casamento', alcool: false }
    const ids = calcularPlano(r).itens.map((i) => i.id)
    expect(ids).not.toContain('cerveja')
    expect(ids).not.toContain('espumante')
  })

  it('casamento e 15 anos incluem buffet como serviço', () => {
    const plano = calcularPlano({ ...base, tipo: 'casamento', adultos: 100, criancas: 10 })
    expect(plano.servicos[0]?.custo).toBe(100 * 150 + 10 * 75)
    expect(plano.orcamento.categorias.comida).toBeGreaterThanOrEqual(plano.servicos[0]!.custo)
  })

  it('cobra aluguel quando a pessoa pede sugestão de salão', () => {
    const r: Respostas = { ...base, local: { modo: 'sugestoes', endereco: 'Tijuca, Rio de Janeiro', espaco: 'salao' } }
    expect(calcularPlano(r).orcamento.categorias.local).toBe(900 + 12 * 40)
  })

  it('indica quando o orçamento não basta', () => {
    const { orcamento } = calcularPlano({ ...base, orcamento: 500 })
    expect(orcamento.situacao).toBe('falta')
    expect(orcamento.diferenca).toBeLessThan(0)
  })

  it('indica quando o orçamento cabe com folga', () => {
    const { orcamento } = calcularPlano({ ...base, orcamento: 100_000 })
    expect(orcamento.situacao).toBe('cabe')
  })

  it('gera itens para todos os tipos de festa, sem quantidades negativas', () => {
    for (const tipo of TIPOS_FESTA) {
      const plano = calcularPlano({ ...base, tipo, adultos: 30, criancas: 10 })
      expect(plano.itens.length).toBeGreaterThan(0)
      for (const i of plano.itens) {
        expect(i.quantidade).toBeGreaterThan(0)
        expect(Number.isFinite(i.custo)).toBe(true)
      }
      expect(Object.keys(CARDAPIOS[tipo]).length).toBeGreaterThan(0)
    }
  })
})

describe('RespostasSchema', () => {
  it('aceita respostas válidas', () => {
    expect(RespostasSchema.safeParse(base).success).toBe(true)
  })

  it('recusa festa sem convidados', () => {
    expect(RespostasSchema.safeParse({ ...base, adultos: 0, criancas: 0 }).success).toBe(false)
  })

  it('recusa endereço com caracteres de controle e números fora do limite', () => {
    expect(RespostasSchema.safeParse({ ...base, local: { modo: 'tenho', endereco: 'Rua\u0000X' } }).success).toBe(false)
    expect(RespostasSchema.safeParse({ ...base, adultos: 10_000_000 }).success).toBe(false)
    expect(RespostasSchema.safeParse({ ...base, adultos: MAX_CONVIDADOS, criancas: 1 }).success).toBe(false)
    expect(RespostasSchema.safeParse({ ...base, orcamento: -10 }).success).toBe(false)
  })

  it('não limita o número de convidados além do tamanho do campo', () => {
    expect(RespostasSchema.safeParse({ ...base, adultos: 5000 }).success).toBe(true)
    expect(RespostasSchema.safeParse({ ...base, adultos: MAX_CONVIDADOS }).success).toBe(true)
  })

  it('calcula festas enormes sem estourar os números', () => {
    const plano = calcularPlano({ ...base, adultos: MAX_CONVIDADOS - 1, criancas: 1 })
    expect(Number.isSafeInteger(plano.orcamento.total)).toBe(true)
    for (const i of plano.itens) expect(Number.isFinite(i.quantidade) && Number.isFinite(i.custo)).toBe(true)
  })
})

describe('checklist e decoração', () => {
  it('ordena as tarefas do prazo mais distante ao dia da festa', () => {
    const lista = montarChecklist({ tipo: 'churrasco' })
    expect(lista[0]?.prazo).toBe('mes')
    expect(lista.at(-1)?.prazo).toBe('dia')
    expect(new Set(lista.map((t) => t.id)).size).toBe(lista.length)
  })

  it('calcula a data de cada prazo a partir da data da festa', () => {
    expect(dataDoPrazo('2026-12-20', 'semana').getDate()).toBe(13)
    expect(dataDoPrazo('2026-12-20', 'dia').getDate()).toBe(20)
  })

  it('as ideias de reserva passam na mesma validação da IA', () => {
    for (const tipo of TIPOS_FESTA) expect(IdeiasSchema.safeParse(IDEIAS_RESERVA[tipo]).success).toBe(true)
  })
})

describe('textos do plano', () => {
  it('monta o título com singular e plural', () => {
    expect(tituloDoPlano({ tipo: 'churrasco', adultos: 36, criancas: 4 })).toBe('Seu churrasco para 40 pessoas')
    expect(tituloDoPlano({ tipo: 'infantil', adultos: 0, criancas: 1 })).toBe('Sua festa infantil para 1 pessoa')
  })

  it('troca o artigo para "do" e "da"', () => {
    expect(doTipo('churrasco')).toBe('do churrasco')
    expect(doTipo('quinze')).toBe('da festa de 15 anos')
  })

  it('formata a data sem voltar um dia por causa do fuso', () => {
    expect(formatarDataFesta('2027-01-16')).toBe('sábado, 16/01')
  })
})