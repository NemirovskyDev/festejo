import {
  createAgentSession,
  createExtensionRuntime,
  defineTool,
  ModelRuntime,
  SessionManager,
  SettingsManager,
  type ResourceLoader,
  type ToolDefinition,
} from '@earendil-works/pi-coding-agent'
import { Type } from 'typebox'
import { IdeiasSchema, type Ideia } from '../src/lib/festa/decoracao.ts'
import { descreverPedido, type Pedido } from './pedido.ts'

/**
 * Agente de decoração do Festejo, no padrão do worker do Tô saindo
 * (Pessoal/Hackathons/BuildersDay/to-saindo/worker/agente.ts): sessão em memória, sem ferramentas
 * nativas do pi (nada de ler arquivo ou rodar comando), uma única ferramenta que valida e salva o
 * resultado, e a sessão abortada assim que ele é salvo.
 */

/** Ideias curtas com uma chamada de ferramenta: o Haiku basta e responde em poucos segundos. */
export const MODELO_PADRAO = 'claude-haiku-5-5'
export const TIMEOUT_PADRAO_MS = 20_000
const MAX_TENTATIVAS_SALVAR = 3

export interface EstadoAgente {
  tentativas: number
  salvas: Ideia[] | null
}

export interface Consumo {
  entrada: number
  saida: number
  total: number
}

export interface ResultadoAgente {
  ideias: Ideia[]
  consumo: Consumo
  modelo: string
  duracaoMs: number
}

function texto(t: string) {
  return { content: [{ type: 'text' as const, text: t }], details: {} }
}

const normalizar = (s: string) => s.trim().toLowerCase().normalize('NFD').replace(/\p{Diacritic}/gu, '')

/** Regras que o zod não cobre e que dependem do pedido. Devolve a primeira violação, ou null. */
export function conferirIdeias(ideias: Ideia[], pedido: Pedido): string | null {
  const titulos = new Set<string>()
  for (const i of ideias) {
    const t = normalizar(i.titulo)
    if (titulos.has(t)) return `Há duas ideias com o título "${i.titulo}". Cada ideia precisa ser diferente.`
    titulos.add(t)
    // Uma ideia sozinha não pode custar mais que toda a verba de decoração (com 20% de tolerância).
    if (pedido.orcamentoDecoracao > 0 && i.custoMax > pedido.orcamentoDecoracao * 1.2) {
      return `A ideia "${i.titulo}" custa até R$ ${i.custoMax}, mais que o orçamento de decoração inteiro (R$ ${pedido.orcamentoDecoracao}). Reduza ou troque.`
    }
  }
  const somaMinima = ideias.reduce((s, i) => s + i.custoMin, 0)
  if (pedido.orcamentoDecoracao > 0 && somaMinima > pedido.orcamentoDecoracao * 2) {
    return `Somando os custos mínimos, as ideias dão R$ ${somaMinima}, mais que o dobro do orçamento (R$ ${pedido.orcamentoDecoracao}). Sugira ideias mais baratas.`
  }
  return null
}

/** A única ferramenta do agente: valida as ideias com o mesmo schema do site e as guarda no estado. */
export function criarFerramentas(pedido: Pedido, estado: EstadoAgente): ToolDefinition[] {
  const salvar_ideias = defineTool({
    name: 'salvar_ideias',
    label: 'Salvar ideias de decoração',
    description:
      'Salva de 3 a 5 ideias de decoração para a festa. Chame UMA vez, com todas as ideias. Se devolver erro, corrija o que a mensagem pede e chame de novo.',
    parameters: Type.Object({
      ideias: Type.Array(
        Type.Object({
          titulo: Type.String({ minLength: 3, maxLength: 60, description: 'Nome curto da ideia' }),
          descricao: Type.String({ minLength: 10, maxLength: 240, description: 'Como montar e por que combina com a festa' }),
          materiais: Type.Array(Type.String({ minLength: 2, maxLength: 60 }), { minItems: 1, maxItems: 6 }),
          custo_min: Type.Integer({ minimum: 0, maximum: 200_000, description: 'Custo mínimo em reais' }),
          custo_max: Type.Integer({ minimum: 0, maximum: 200_000, description: 'Custo máximo em reais' }),
        }),
        { minItems: 3, maxItems: 5 },
      ),
    }),
    execute: async (_id, params) => {
      estado.tentativas += 1
      if (estado.tentativas > MAX_TENTATIVAS_SALVAR) throw new Error('Limite de tentativas atingido. Encerre.')
      const convertidas = params.ideias.map((i) => ({
        titulo: i.titulo,
        descricao: i.descricao,
        materiais: i.materiais,
        custoMin: i.custo_min,
        custoMax: i.custo_max,
      }))
      const validas = IdeiasSchema.safeParse(convertidas)
      if (!validas.success) {
        throw new Error(`Ideias inválidas: ${validas.error.issues.map((x) => `${x.path.join('.')}: ${x.message}`).join('; ')}. Corrija e chame de novo.`)
      }
      const problema = conferirIdeias(validas.data, pedido)
      if (problema) throw new Error(problema)
      estado.salvas = validas.data
      return texto('Ideias salvas. Encerre sem escrever mais nada.')
    },
  })
  return [salvar_ideias] as unknown as ToolDefinition[]
}

export const SISTEMA = `Você é o assistente de decoração do Festejo, um site brasileiro que planeja festas. Sua tarefa: sugerir de 3 a 5 ideias de decoração para a festa descrita e salvá-las com a ferramenta salvar_ideias, numa única chamada.
Cada ideia: um título curto, uma descrição de até 240 caracteres dizendo como montar e por que combina com a festa e com o espaço, de 1 a 6 materiais que se compram em loja de festa, papelaria, floricultura ou mercado, e uma faixa de custo realista em reais (preços do Brasil em 2026).
Regras:
- Português do Brasil, tom simples e prático. Nada de marcas, lojas específicas nem personagens licenciados: descreva temas genéricos (por exemplo "fundo do mar", não o nome de um filme).
- As ideias juntas devem caber no orçamento de decoração informado; inclua pelo menos uma ideia barata, que a própria pessoa monte.
- Adapte ao espaço: área externa pede itens que aguentam vento e sol; em casa, itens pequenos e reaproveitáveis. Se houver crianças, nada de peças pequenas soltas, vidro ao alcance ou objetos cortantes.
- Segurança: nada de velas acesas, tochas ou outro fogo na decoração (as velas do bolo não contam), e nada de fogos de artifício. Para luz, use cordões de LED ou velas de LED.
- Não faça perguntas e não escreva texto fora da ferramenta. Você só tem a ferramenta salvar_ideias.`

/** Carregador sem extensões, skills nem arquivos de contexto: o agente só vê o prompt acima. */
export function carregadorVazio(sistema: string = SISTEMA): ResourceLoader {
  return {
    getExtensions: () => ({ extensions: [], errors: [], runtime: createExtensionRuntime() }),
    getSkills: () => ({ skills: [], diagnostics: [] }),
    getPrompts: () => ({ prompts: [], diagnostics: [] }),
    getThemes: () => ({ themes: [], diagnostics: [] }),
    getAgentsFiles: () => ({ agentsFiles: [] }),
    getSystemPrompt: () => sistema,
    getSystemPromptSource: () => undefined,
    getAppendSystemPrompt: () => [],
    getAppendSystemPromptSources: () => [],
    extendResources: () => {},
    reload: async () => {},
  }
}

/**
 * Autenticação: por padrão a assinatura do pi (~/.pi/agent/auth.json, feita com `pi login`).
 * Com AGENTE_AUTH=chave usa ANTHROPIC_API_KEY. Sem isso a variável é removida do processo para o pi
 * não preferir a chave por engano.
 */
export async function criarRuntime(): Promise<ModelRuntime> {
  const usarChave = process.env.AGENTE_AUTH === 'chave'
  const chave = process.env.ANTHROPIC_API_KEY
  if (!usarChave) delete process.env.ANTHROPIC_API_KEY
  const runtime = await ModelRuntime.create()
  if (usarChave) {
    if (!chave) throw new Error('AGENTE_AUTH=chave, mas ANTHROPIC_API_KEY está vazia')
    await runtime.setRuntimeApiKey('anthropic', chave)
  }
  return runtime
}

/**
 * Roda o PiAgent e devolve as ideias validadas. Lança erro se falhar, passar do tempo ou terminar sem
 * salvar: o servidor responde 503 e o site usa as ideias prontas.
 */
export async function gerarIdeias(pedido: Pedido, opcoes: { timeoutMs?: number; modelo?: string } = {}): Promise<ResultadoAgente> {
  const inicio = Date.now()
  const timeoutMs = opcoes.timeoutMs ?? TIMEOUT_PADRAO_MS
  const modeloId = opcoes.modelo ?? process.env.AGENTE_MODELO ?? MODELO_PADRAO
  const modelRuntime = await criarRuntime()
  const model = modelRuntime.getModel('anthropic', modeloId)
  if (!model) throw new Error(`Modelo ${modeloId} não encontrado no pi`)

  const estado: EstadoAgente = { tentativas: 0, salvas: null }
  const cwd = process.cwd()
  const { session } = await createAgentSession({
    cwd,
    model,
    thinkingLevel: 'off',
    modelRuntime,
    resourceLoader: carregadorVazio(),
    sessionManager: SessionManager.inMemory(cwd),
    settingsManager: SettingsManager.inMemory({ compaction: { enabled: false }, retry: { enabled: false } }),
    noTools: 'builtin',
    customTools: criarFerramentas(pedido, estado),
  })

  let expirou = false
  const relogio = setTimeout(() => {
    expirou = true
    void session.abort()
  }, timeoutMs)
  const desinscrever = session.subscribe((evento) => {
    // Salvou: não gasta mais tokens com a despedida do modelo.
    if (evento.type === 'tool_execution_end' && evento.toolName === 'salvar_ideias' && !evento.isError) void session.abort()
  })

  try {
    await session.prompt(`Sugira as ideias de decoração para esta festa e salve com salvar_ideias.\n\n${descreverPedido(pedido)}`)
    const t = session.getSessionStats().tokens
    if (!estado.salvas) throw new Error(expirou ? `PiAgent passou de ${timeoutMs} ms` : 'PiAgent terminou sem salvar as ideias')
    return {
      ideias: estado.salvas,
      consumo: { entrada: t.input, saida: t.output, total: t.total },
      modelo: modeloId,
      duracaoMs: Date.now() - inicio,
    }
  } finally {
    clearTimeout(relogio)
    desinscrever()
    session.dispose()
  }
}
