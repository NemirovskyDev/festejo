import { config, z } from 'zod'
import { ESPACOS, MAX_CONVIDADOS, MAX_ORCAMENTO, TIPOS_FESTA } from './constantes'

// Sem compilar validadores com new Function: a CSP do site (vercel.json) bloqueia eval, e o teste que o zod
// faz para descobrir isso (na construção do primeiro schema) gera uma violação no console. Por isso a mesma
// linha está no topo de decoracao.ts e osm.ts: quem carregar primeiro já desliga o teste.
config({ jitless: true })

/** Schemas das respostas. As constantes e os textos moram em constantes.ts (sem zod) e são reexportados aqui. */
export * from './constantes'

const textoLimpo = (max: number) =>
  z
    .string()
    .trim()
    .min(2, 'Escreva pelo menos 2 letras.')
    .max(max, `Use no máximo ${max} caracteres.`)
    // Sem caracteres de controle: o texto vai para URLs de busca e para o PDF.
    // oxlint-disable-next-line no-control-regex
    .refine((v) => !/[\u0000-\u001f\u007f]/.test(v), 'Texto com caracteres inválidos.')

export const CoordenadasSchema = z.object({
  lat: z.number().min(-90).max(90),
  lon: z.number().min(-180).max(180),
  rotulo: z.string().max(300),
})
export type Coordenadas = z.infer<typeof CoordenadasSchema>

export const LocalSchema = z.discriminatedUnion('modo', [
  z.object({ modo: z.literal('tenho'), endereco: textoLimpo(200) }),
  z.object({ modo: z.literal('sugestoes'), endereco: textoLimpo(200), espaco: z.enum(ESPACOS) }),
])
export type Local = z.infer<typeof LocalSchema>

/** Data da festa no formato AAAA-MM-DD (opcional). */
const DataSchema = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, 'Use uma data válida.')
  .refine((v) => !Number.isNaN(Date.parse(`${v}T12:00:00`)), 'Use uma data válida.')

export const RespostasSchema = z
  .object({
    tipo: z.enum(TIPOS_FESTA),
    data: DataSchema.optional(),
    adultos: z.number().int().min(0).max(MAX_CONVIDADOS),
    criancas: z.number().int().min(0).max(MAX_CONVIDADOS),
    duracao: z.union([z.literal(3), z.literal(4), z.literal(5), z.literal(6)]),
    alcool: z.boolean(),
    local: LocalSchema,
    /** Orçamento total em reais; ausente = "me dá uma estimativa". */
    orcamento: z.number().int().min(1).max(MAX_ORCAMENTO).optional(),
  })
  .refine((r) => r.adultos + r.criancas >= 1, { message: 'Informe pelo menos 1 convidado.', path: ['adultos'] })
  .refine((r) => r.adultos + r.criancas <= MAX_CONVIDADOS, {
    message: `Use no máximo ${MAX_CONVIDADOS.toLocaleString('pt-BR')} convidados.`,
    path: ['adultos'],
  })

export type Respostas = z.infer<typeof RespostasSchema>
