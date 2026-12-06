import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import type { ToolDefinition } from '@earendil-works/pi-coding-agent'
import { conferirIdeias, criarFerramentas, type EstadoAgente } from './agente.ts'
import { descreverPedido, type Pedido } from './pedido.ts'

const PEDIDO: Pedido = { tipo: 'infantil', convidados: 30, criancas: 20, espaco: 'salao', orcamentoDecoracao: 400 }

const ideia = (titulo: string, custoMin = 50, custoMax = 120) => ({
  titulo,
  descricao: 'Uma descrição com mais de dez caracteres.',
  materiais: ['Balões'],
  custo_min: custoMin,
  custo_max: custoMax,
})

/** Chama a ferramenta salvar_ideias como o pi chamaria. */
function salvar(estado: EstadoAgente, ideias: unknown[]) {
  const [ferramenta] = criarFerramentas(PEDIDO, estado) as (ToolDefinition & {
    execute: (id: string, params: unknown) => Promise<unknown>
  })[]
  return ferramenta!.execute('t1', { ideias })
}

describe('ferramenta salvar_ideias', () => {
  it('salva ideias válidas convertendo para o formato do site', async () => {
    const estado: EstadoAgente = { tentativas: 0, salvas: null }
    await salvar(estado, [ideia('Painel de balões'), ideia('Mesa temática'), ideia('Varal de fotos')])
    assert.equal(estado.salvas?.length, 3)
    assert.equal(estado.salvas?.[0]?.custoMin, 50)
  })

  it('recusa faixa invertida, títulos repetidos e ideia mais cara que o orçamento', async () => {
    const estado: EstadoAgente = { tentativas: 0, salvas: null }
    await assert.rejects(salvar(estado, [ideia('A ideia', 200, 100), ideia('Outra'), ideia('Mais uma')]), /invertida|inválidas/i)
    await assert.rejects(salvar(estado, [ideia('Painel'), ideia('painel'), ideia('Mesa')]), /duas ideias/)
    await assert.rejects(salvar(estado, [ideia('Arco gigante', 100, 900), ideia('Mesa'), ideia('Varal')]), /orçamento/)
    assert.equal(estado.salvas, null)
  })

  it('para depois de 3 tentativas', async () => {
    const estado: EstadoAgente = { tentativas: 3, salvas: null }
    await assert.rejects(salvar(estado, [ideia('A'), ideia('B'), ideia('C')]), /Limite/)
  })
})

describe('conferirIdeias e descreverPedido', () => {
  it('aceita ideias que cabem no orçamento', () => {
    const ok = [ideia('Um'), ideia('Dois'), ideia('Três')].map((i) => ({ ...i, custoMin: i.custo_min, custoMax: i.custo_max }))
    assert.equal(conferirIdeias(ok, PEDIDO), null)
  })

  it('descreve a festa só com os campos validados', () => {
    const t = descreverPedido(PEDIDO)
    assert.match(t, /Festa infantil/)
    assert.match(t, /20 crianças/)
    assert.match(t, /salão de festas/)
    assert.match(t, /R\$ 400/)
  })
})
