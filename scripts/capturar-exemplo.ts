/**
 * Captura os fornecedores reais do plano de exemplo (churrasco em Botafogo) e grava em
 * src/dados/fornecedores-exemplo.json. O exemplo usa essa cópia para a apresentação não depender
 * do Overpass, que fica sobrecarregado em alguns horários.
 *
 * Uso: node scripts/capturar-exemplo.ts   (Node 24+, que roda TypeScript direto)
 * Tenta de novo a cada 30 s, por até ~30 minutos, até algum servidor responder.
 */
import { mkdir, writeFile } from 'node:fs/promises'
import { buscarFornecedores, type CategoriaFornecedor } from '../src/servicos/osm.ts'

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
console.error('Nenhum servidor do Overpass respondeu. Rode de novo mais tarde.')
process.exit(1)
