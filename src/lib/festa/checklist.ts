import type { Respostas, TipoFesta } from './tipos'

export type Prazo = 'mes' | 'duasSemanas' | 'semana' | 'vespera' | 'dia'

export const PRAZOS: readonly Prazo[] = ['mes', 'duasSemanas', 'semana', 'vespera', 'dia']

export const NOME_PRAZO: Record<Prazo, string> = {
  mes: '1 mês antes',
  duasSemanas: '2 semanas antes',
  semana: '1 semana antes',
  vespera: 'Na véspera',
  dia: 'No dia',
}

/** Dias antes da festa em que cada prazo começa. */
const DIAS_ANTES: Record<Prazo, number> = { mes: 30, duasSemanas: 14, semana: 7, vespera: 1, dia: 0 }

export interface TarefaChecklist {
  id: string
  texto: string
  prazo: Prazo
}

type Modelo = Omit<TarefaChecklist, 'id'> & { id: string }

const COMUNS: Modelo[] = [
  { id: 'lista', texto: 'Fechar a lista de convidados', prazo: 'mes' },
  { id: 'convite', texto: 'Enviar os convites', prazo: 'mes' },
  { id: 'confirmar', texto: 'Confirmar presença dos convidados', prazo: 'semana' },
  { id: 'bebidas', texto: 'Comprar bebidas e descartáveis', prazo: 'semana' },
  { id: 'gelo', texto: 'Comprar o gelo', prazo: 'vespera' },
  { id: 'arrumar', texto: 'Arrumar o espaço e a decoração', prazo: 'dia' },
]

const POR_TIPO: Record<TipoFesta, Modelo[]> = {
  churrasco: [
    { id: 'churrasqueira', texto: 'Reservar a churrasqueira ou o espaço', prazo: 'mes' },
    { id: 'churrasqueiro', texto: 'Combinar quem vai assar a carne', prazo: 'duasSemanas' },
    { id: 'carne', texto: 'Encomendar a carne no açougue', prazo: 'semana' },
    { id: 'carvao', texto: 'Comprar carvão e acendedor', prazo: 'vespera' },
    { id: 'temperar', texto: 'Temperar as carnes', prazo: 'vespera' },
  ],
  aniversario: [
    { id: 'salgados', texto: 'Encomendar salgados e docinhos', prazo: 'duasSemanas' },
    { id: 'bolo', texto: 'Encomendar o bolo', prazo: 'duasSemanas' },
    { id: 'velas', texto: 'Comprar velas e itens do parabéns', prazo: 'semana' },
  ],
  infantil: [
    { id: 'tema', texto: 'Escolher o tema da festa', prazo: 'mes' },
    { id: 'recreacao', texto: 'Contratar recreação ou brinquedos', prazo: 'mes' },
    { id: 'salgados', texto: 'Encomendar salgados, docinhos e bolo', prazo: 'duasSemanas' },
    { id: 'lembrancinhas', texto: 'Preparar as lembrancinhas', prazo: 'semana' },
  ],
  casamento: [
    { id: 'espaco', texto: 'Fechar o espaço da cerimônia e da festa', prazo: 'mes' },
    { id: 'buffet', texto: 'Contratar o buffet', prazo: 'mes' },
    { id: 'foto', texto: 'Contratar fotografia e música', prazo: 'mes' },
    { id: 'degustacao', texto: 'Fazer a degustação do buffet', prazo: 'duasSemanas' },
    { id: 'roteiro', texto: 'Passar o roteiro do dia com os fornecedores', prazo: 'semana' },
  ],
  quinze: [
    { id: 'espaco', texto: 'Fechar o espaço e o buffet', prazo: 'mes' },
    { id: 'roupa', texto: 'Escolher o vestido ou a roupa da aniversariante', prazo: 'mes' },
    { id: 'valsa', texto: 'Ensaiar a valsa', prazo: 'duasSemanas' },
    { id: 'dj', texto: 'Confirmar DJ e roteiro da festa', prazo: 'semana' },
  ],
  cha_bebe: [
    { id: 'brincadeiras', texto: 'Planejar as brincadeiras', prazo: 'duasSemanas' },
    { id: 'salgados', texto: 'Encomendar salgados, docinhos e bolo', prazo: 'duasSemanas' },
    { id: 'lista-presentes', texto: 'Montar a lista de presentes ou de fraldas', prazo: 'mes' },
  ],
  confraternizacao: [
    { id: 'espaco', texto: 'Reservar o espaço ou o bar', prazo: 'mes' },
    { id: 'vaquinha', texto: 'Combinar a divisão dos custos', prazo: 'duasSemanas' },
    { id: 'salgados', texto: 'Encomendar os salgados', prazo: 'semana' },
  ],
  outra: [
    { id: 'comida', texto: 'Encomendar a comida', prazo: 'duasSemanas' },
    { id: 'musica', texto: 'Preparar a playlist ou contratar música', prazo: 'semana' },
  ],
}

export function montarChecklist(r: Pick<Respostas, 'tipo'>): TarefaChecklist[] {
  const tarefas = [...POR_TIPO[r.tipo], ...COMUNS]
  const ordem = (p: Prazo) => PRAZOS.indexOf(p)
  return tarefas
    .map((t) => ({ ...t, id: `${r.tipo}-${t.id}` }))
    .sort((a, b) => ordem(a.prazo) - ordem(b.prazo))
}

/** Data em que o prazo começa, quando a pessoa informou a data da festa. */
export function dataDoPrazo(dataFesta: string, prazo: Prazo): Date {
  const d = new Date(`${dataFesta}T12:00:00`)
  d.setDate(d.getDate() - DIAS_ANTES[prazo])
  return d
}

export function formatarDataCurta(d: Date): string {
  return d.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' })
}
