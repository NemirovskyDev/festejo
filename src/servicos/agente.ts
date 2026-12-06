import { IDEIAS_RESERVA, IdeiasSchema, type Ideia } from '../dominio/decoracao'
import { DECORACAO } from '../dominio/insumos'
import { totalConvidados, type Respostas } from '../dominio/tipos'

/**
 * Cliente do worker do PiAgent (pasta worker/). O worker roda numa máquina do time, fora da Vercel.
 * Se a URL não estiver configurada, se o worker não responder a tempo ou se a resposta vier fora do
 * formato, entram as ideias prontas. Quem usa o site nunca vê erro por causa da IA.
 */

const TEMPO_LIMITE_MS = 25_000

export interface ResultadoDecoracao {
  ideias: Ideia[]
  origem: 'ia' | 'reserva'
}

/** O pedido leva só o necessário: nada de endereço, nome ou data. */
export function montarPedido(r: Respostas) {
  const convidados = totalConvidados(r)
  const regra = DECORACAO[r.tipo]
  return {
    tipo: r.tipo,
    convidados,
    criancas: r.criancas,
    espaco: r.local.modo === 'sugestoes' ? r.local.espaco : 'nao_informado',
    orcamentoDecoracao: Math.round(regra.base + regra.porPessoa * convidados),
  }
}

const HOSTS_LOCAIS = new Set(['localhost', '127.0.0.1', '[::1]'])

/** A própria página está aberta nesta máquina (dev ou `vite preview`)? */
const paginaLocal = () => typeof location !== 'undefined' && HOSTS_LOCAIS.has(location.hostname)

/**
 * Endereço do worker, ou null para usar as ideias prontas.
 * Aceita https em qualquer caso; http só para um worker local E com a página também local. Se um build com
 * VITE_AGENTE_URL=localhost for publicado por engano, o site no ar não tenta falar com o localhost de quem
 * o abre (o Chrome pediria permissão de "rede local" e o pedido falharia de qualquer jeito).
 */
export function urlDoAgente(): string | null {
  const url = import.meta.env.VITE_AGENTE_URL
  if (typeof url !== 'string' || !url) return null
  try {
    const u = new URL(url)
    const aceita = u.protocol === 'https:' || (HOSTS_LOCAIS.has(u.hostname) && paginaLocal())
    return aceita ? u.toString().replace(/\/$/, '') : null
  } catch {
    return null
  }
}

export async function pedirDecoracao(r: Respostas, sinal?: AbortSignal): Promise<ResultadoDecoracao> {
  const reserva: ResultadoDecoracao = { ideias: IDEIAS_RESERVA[r.tipo], origem: 'reserva' }
  const base = urlDoAgente()
  if (!base) return reserva

  const controle = new AbortController()
  const relogio = setTimeout(() => controle.abort(), TEMPO_LIMITE_MS)
  sinal?.addEventListener('abort', () => controle.abort(), { once: true })
  try {
    const resposta = await fetch(`${base}/decoracao`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(montarPedido(r)),
      signal: controle.signal,
    })
    if (!resposta.ok) return reserva
    const json: unknown = await resposta.json()
    const ideias = IdeiasSchema.safeParse((json as { ideias?: unknown } | null)?.ideias)
    return ideias.success ? { ideias: ideias.data, origem: 'ia' } : reserva
  } catch {
    return reserva
  } finally {
    clearTimeout(relogio)
  }
}
