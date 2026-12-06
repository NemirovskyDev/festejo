import { formatarReais, type Calculo, type ItemCompra } from '../../../dominio/calculo'
import type { Grupo } from '../../../dominio/insumos'

const NOME_GRUPO: Record<Grupo, string> = {
  comida: 'Comida',
  bebida: 'Bebida',
  apoio: 'Descartáveis, gelo e carvão',
}
const ORDEM: Grupo[] = ['comida', 'bebida', 'apoio']

function Tabela({ legenda, linhas }: { legenda: string; linhas: { id: string; nome: string; texto: string; detalhe?: string; custo: number }[] }) {
  return (
    // Papéis explícitos: no celular as linhas viram grid, e o Safari descarta a semântica de tabela sem eles.
    <table className="tabela" role="table">
      <caption>{legenda}</caption>
      <thead role="rowgroup">
        <tr role="row">
          <th scope="col" role="columnheader">Item</th>
          <th scope="col" role="columnheader">Quantidade</th>
          <th scope="col" role="columnheader" className="tabela__valor">
            Custo estimado
          </th>
        </tr>
      </thead>
      <tbody role="rowgroup">
        {linhas.map((l) => (
          <tr key={l.id} role="row">
            <th scope="row" role="rowheader">{l.nome}</th>
            <td role="cell">
              <span className="numero">{l.texto}</span>
              {l.detalhe && <span className="tabela__detalhe">{l.detalhe}</span>}
            </td>
            <td role="cell" className="tabela__valor numero">{formatarReais(l.custo)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}

export function SecaoCompras({ calculo }: { calculo: Calculo }) {
  const porGrupo = (g: Grupo): ItemCompra[] => calculo.itens.filter((i) => i.grupo === g)
  return (
    <section id="compras" className="plano-secao" aria-labelledby="titulo-compras">
      <div className="plano-secao__cabeca">
        <h2 id="titulo-compras">Comida e bebida</h2>
        <p>Estimativas com margem de segurança de 10%, já arredondadas para as embalagens do mercado.</p>
      </div>
      <div className="plano-secao__corpo">
        {calculo.servicos.length > 0 && (
          <Tabela
            legenda="Serviços"
            linhas={calculo.servicos.map((s) => ({ id: s.id, nome: s.nome, texto: `${calculo.convidados} convidados`, detalhe: s.detalhe, custo: s.custo }))}
          />
        )}
        {ORDEM.map((g) => {
          const itens = porGrupo(g)
          return itens.length ? <Tabela key={g} legenda={NOME_GRUPO[g]} linhas={itens} /> : null
        })}
      </div>
    </section>
  )
}
