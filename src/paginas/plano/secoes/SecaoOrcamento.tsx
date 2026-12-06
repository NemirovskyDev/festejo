import { NOME_CATEGORIA, formatarReais, type Categoria, type Orcamento } from '../../../dominio/calculo'
import { Icone } from '../../../componentes/Icone'

const ORDEM: Categoria[] = ['comida', 'bebida', 'local', 'decoracao', 'extras']

function mensagem(o: Orcamento): string {
  const folga = formatarReais(Math.abs(o.diferenca ?? 0))
  switch (o.situacao) {
    case 'cabe':
      return `Cabe no seu orçamento, com ${folga} de folga.`
    case 'apertado':
      return `Cabe, mas no limite: sobram ${folga}. Vale guardar uma reserva.`
    case 'falta':
      return `Seu orçamento está ${folga} abaixo do estimado. Veja abaixo onde dá para economizar.`
    default:
      return 'Você pediu uma estimativa: este é o custo médio de uma festa assim.'
  }
}

export function SecaoOrcamento({ orcamento, dicas }: { orcamento: Orcamento; dicas: string[] }) {
  const total = orcamento.total || 1
  return (
    <section id="orcamento" className="plano-secao" aria-labelledby="titulo-orcamento">
      <div className="plano-secao__cabeca">
        <h2 id="titulo-orcamento">Orçamento</h2>
        <p>Como o valor se divide entre as partes da festa.</p>
      </div>
      <div className="plano-secao__corpo">
        <div className="orcamento__topo">
          <div>
            <p className="orcamento__rotulo">{orcamento.informado !== undefined ? 'Custo estimado' : 'Estimativa'}</p>
            <p className="orcamento__total numero">{formatarReais(orcamento.total)}</p>
          </div>
          {orcamento.informado !== undefined && (
            <div>
              <p className="orcamento__rotulo">Seu orçamento</p>
              <p className="orcamento__total orcamento__total--seu numero">{formatarReais(orcamento.informado)}</p>
            </div>
          )}
        </div>
        <p className="orcamento__situacao" data-situacao={orcamento.situacao}>
          {orcamento.situacao !== 'estimativa' && (
            <Icone nome={orcamento.situacao === 'cabe' ? 'check' : 'alerta'} tamanho={18} />
          )}
          <span>{mensagem(orcamento)}</span>
        </p>

        <ul className="barras">
          {ORDEM.map((c) => {
            const valor = orcamento.categorias[c]
            const pct = Math.round((valor / total) * 100)
            return (
              <li key={c} className="barras__item">
                <span className="barras__nome">{NOME_CATEGORIA[c]}</span>
                <span className="barras__valor numero">
                  {formatarReais(valor)} <span className="barras__pct">({pct}%)</span>
                </span>
                <span className="barras__trilho" aria-hidden="true">
                  <span className="barras__cheio" style={{ width: `${Math.max(pct, valor > 0 ? 2 : 0)}%` }} />
                </span>
              </li>
            )
          })}
        </ul>

        <div className="orcamento__dicas" data-destaque={orcamento.situacao === 'falta' || orcamento.situacao === 'apertado' ? '' : undefined}>
          <h3>Onde dá para economizar</h3>
          <ul>
            {dicas.map((d) => (
              <li key={d}>{d}</li>
            ))}
          </ul>
        </div>

        <ul className="orcamento__notas">
          {orcamento.observacoes.map((o) => (
            <li key={o}>{o}</li>
          ))}
        </ul>
      </div>
    </section>
  )
}
