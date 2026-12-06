/**
 * Worker de ideias de decoração do Festejo. Roda fora da Vercel, numa máquina do time:
 *   cd worker && npm start
 * Configuração em worker/.env (modelo em .env.example). O login do PiAgent fica em
 * ~/.pi/agent/auth.json (feito com `pi login`) e nunca vai para o Git.
 */
import { gerarIdeias } from './agente.ts'
import { criarServidor } from './servidor.ts'

const log = (m: string) => console.log(`[worker ${new Date().toLocaleTimeString('pt-BR', { timeZone: 'America/Sao_Paulo' })}] ${m}`)

function inteiro(nome: string, padrao: number, min: number, max: number): number {
  const bruto = process.env[nome]
  if (bruto === undefined || bruto === '') return padrao
  const n = Number(bruto)
  if (!Number.isInteger(n) || n < min || n > max) throw new Error(`${nome} precisa ser um número inteiro entre ${min} e ${max}.`)
  return n
}

const porta = inteiro('PORTA', 8787, 1, 65_535)
// 127.0.0.1 por padrão: só esta máquina (e um túnel rodando nela) alcança o worker.
const host = process.env.HOST || '127.0.0.1'
const origens = (process.env.ORIGENS_PERMITIDAS || 'http://localhost:5180,http://localhost:4173')
  .split(',')
  .map((s) => s.trim())
  .filter(Boolean)

for (const origem of origens) {
  const u = new URL(origem) // lança erro claro se a lista tiver algo que não é URL
  if (u.pathname !== '/' || u.search) throw new Error(`ORIGENS_PERMITIDAS: use só esquema e domínio, sem caminho (${origem}).`)
}

const servidor = criarServidor({
  gerar: (pedido) => gerarIdeias(pedido),
  origens,
  porMinutoPorIp: inteiro('POR_MINUTO_POR_IP', 6, 1, 600),
  limiteDiario: inteiro('LIMITE_DIARIO', 300, 1, 100_000),
  simultaneos: inteiro('SIMULTANEOS', 2, 1, 10),
  confiarProxy: process.env.CONFIAR_PROXY === '1',
  log,
})

servidor.on('error', (erro: NodeJS.ErrnoException) => {
  console.error(erro.code === 'EADDRINUSE' ? `[worker] a porta ${porta} já está em uso. Troque PORTA no .env.` : `[worker] ${erro.message}`)
  process.exit(1)
})

servidor.listen(porta, host, () => {
  log(`ouvindo em http://${host}:${porta} (origens: ${origens.join(', ')})`)
})

const encerrar = () => {
  log('encerrando')
  servidor.close(() => process.exit(0))
  // Se algum pedido ao modelo estiver pendurado, não espera para sempre.
  setTimeout(() => process.exit(0), 3000).unref()
}
process.on('SIGINT', encerrar)
process.on('SIGTERM', encerrar)
