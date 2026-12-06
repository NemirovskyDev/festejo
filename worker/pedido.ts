import { z } from 'zod'
import { ESPACOS, MAX_CONVIDADOS, NOME_ESPACO, NOME_TIPO, TIPOS_FESTA } from '../src/dominio/constantes.ts'

/**
 * O pedido que o site manda (ver `montarPedido` em src/servicos/agente.ts). Só números e listas fechadas:
 * nada de texto livre, endereço, nome ou data, então não há como injetar instrução no prompt.
 */
export const PedidoSchema = z
  .object({
    tipo: z.enum(TIPOS_FESTA),
    convidados: z.number().int().min(1).max(MAX_CONVIDADOS),
    criancas: z.number().int().min(0).max(MAX_CONVIDADOS),
    espaco: z.enum([...ESPACOS, 'nao_informado']),
    orcamentoDecoracao: z.number().int().min(0).max(200_000),
  })
  .strict()
  .refine((p) => p.criancas <= p.convidados, { message: 'Há mais crianças que convidados.', path: ['criancas'] })

export type Pedido = z.infer<typeof PedidoSchema>

/** Chave de cache: o mesmo pedido devolve as mesmas ideias sem gastar outra chamada ao modelo. */
export const chaveDoPedido = (p: Pedido) => `${p.tipo}|${p.convidados}|${p.criancas}|${p.espaco}|${p.orcamentoDecoracao}`

/** Descrição da festa para o modelo, em linguagem natural, montada só a partir de campos validados. */
export function descreverPedido(p: Pedido): string {
  const espaco = p.espaco === 'nao_informado' ? 'não informado' : NOME_ESPACO[p.espaco].toLowerCase()
  const criancas = p.criancas === 0 ? 'nenhuma criança' : p.criancas === 1 ? '1 criança' : `${p.criancas} crianças`
  return [
    `Tipo de festa: ${NOME_TIPO[p.tipo]}.`,
    `Convidados: ${p.convidados} no total, sendo ${criancas}.`,
    `Espaço: ${espaco}.`,
    `Orçamento para decoração: R$ ${p.orcamentoDecoracao.toLocaleString('pt-BR')}.`,
  ].join('\n')
}
