/**
 * Captura os fornecedores reais do plano de exemplo (churrasco em Botafogo) e grava em
 * src/dados/fornecedores-exemplo.json. O exemplo usa essa cópia para a apresentação não depender
 * do Overpass, que fica sobrecarregado em alguns horários.
 *
 * Uso: node scripts/capturar-exemplo.ts   (Node 24+, que roda TypeScript direto)
 * Usa a mesma busca do site: cache → Overpass (3 espelhos) → Nominatim como reserva. Tenta de novo
 * a cada 30 s, por até ~30 minutos. Termina com código 1 se nenhuma tentativa gravar o arquivo.
 */
import { mkdir, writeFile } from 'node:fs/promises'
import type { CategoriaFornecedor } from '../src/servicos/osm.ts'

// O Nominatim recusa (403) clientes sem User-Agent identificável, e o fetch do Node não manda um. Navegadores mandam.
const fetchOriginal = globalThis.fetch
globalThis.fetch = (entrada, init) => {
  const headers = new Headers(init?.headers)
  if (!headers.has('User-Agent')) headers.set('User-Agent', 'festejo-capturar-exemplo/1.0 (+https://github.com/NemirovskyDev/festejo)')
  return fetchOriginal(entrada, { ...init, headers })
}
// Import dinâmico: só depois do ajuste acima.
const { buscarFornecedores } = await import('../src/servicos/osm.ts')

// Precisam bater com EXEMPLO em src/paginas/plano/Plano.tsx e com CATEGORIAS_POR_TIPO.churrasco.
const CENTRO = { lat: -22.9519, lon: -43.184 }
const CATEGORIAS: CategoriaFornecedor[] = ['acougues', 'bebidas', 'mercados', 'festa']
const RAIO = 3000
const PASTA = new URL('../src/dados/', import.meta.url)
const TENTATIVAS = 30
const ESPERA_MS = 30_000

for (let i = 1; i <= TENTATIVAS; i++) {
  try {
    const fornecedores = await buscarFornecedores(CENTRO, CATEGORIAS, RAIO)
    if (!fornecedores.length) throw new Error('o servidor respondeu, mas sem nenhum lugar')
    await mkdir(PASTA, { recursive: true })
    const conteudo = { capturadoEm: new Date().toISOString(), centro: CENTRO, raio: RAIO, categorias: CATEGORIAS, fornecedores }
    await writeFile(new URL('fornecedores-exemplo.json', PASTA), `${JSON.stringify(conteudo, null, 2)}\n`, 'utf8')
    console.log(`ok: ${fornecedores.length} fornecedores gravados na tentativa ${i}`)
    process.exit(0)
  } catch (erro) {
    console.log(`tentativa ${i} falhou: ${erro instanceof Error ? erro.message : String(erro)}`)
    if (i < TENTATIVAS) await new Promise((r) => setTimeout(r, ESPERA_MS))
  }
}
console.error('Nem o Overpass nem o Nominatim responderam. Nada foi gravado. Rode de novo mais tarde.')
process.exit(1)
