import type { Fornecedor } from './osm'

/**
 * Cópia fixa dos fornecedores do plano de exemplo, gerada por `node scripts/capturar-exemplo.ts`.
 * O glob devolve vazio se o arquivo ainda não existir, então o build nunca quebra por causa dele:
 * nesse caso o exemplo busca ao vivo, como qualquer plano.
 */
const arquivos = import.meta.glob<{ fornecedores?: unknown }>('../dados/fornecedores-exemplo.json', { import: 'default' })

export async function fornecedoresDoExemplo(): Promise<Fornecedor[] | null> {
  const carregar = Object.values(arquivos)[0]
  if (!carregar) return null
  try {
    const dados = await carregar()
    return Array.isArray(dados.fornecedores) && dados.fornecedores.length ? (dados.fornecedores as Fornecedor[]) : null
  } catch {
    return null
  }
}
