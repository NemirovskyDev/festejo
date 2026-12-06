import { useId, useMemo } from 'react'
import { NOME_PRAZO, PRAZOS, dataDoPrazo, formatarDataCurta, montarChecklist } from '../../../dominio/checklist'
import type { Respostas } from '../../../dominio/tipos'
import { Faisca } from '../../../componentes/Faisca'

interface Props {
  respostas: Respostas
  feitos: string[]
  onAlternar: (idTarefa: string, feito: boolean) => void
}

export function SecaoChecklist({ respostas, feitos, onAlternar }: Props) {
  const id = useId()
  const tarefas = useMemo(() => montarChecklist(respostas), [respostas])
  const marcados = new Set(feitos)
  const total = tarefas.length
  const prontos = tarefas.filter((t) => marcados.has(t.id)).length

  return (
    <section id="checklist" className="plano-secao" aria-labelledby="titulo-checklist">
      <div className="plano-secao__cabeca">
        <h2 id="titulo-checklist">Checklist</h2>
        <p>{respostas.data ? 'O que fazer e a partir de quando, contando da data da festa.' : 'O que fazer e quando. Informe a data da festa para ver os dias certinhos.'}</p>
      </div>

      <div className="plano-secao__corpo">
        <div className="checklist__progresso">
          <label htmlFor={`${id}-progresso`} className="numero">
            {prontos} de {total} feitos
          </label>
          <progress className="progresso" id={`${id}-progresso`} max={total} value={prontos} />
        </div>
        <p className="so-leitor" role="status">
          {prontos === total ? 'Tudo pronto.' : ''}
        </p>
        {prontos === total && <p className="checklist__fim">Tudo pronto. Agora é só aproveitar a festa!</p>}

        <div className="checklist">
          {PRAZOS.map((prazo) => {
            const doPrazo = tarefas.filter((t) => t.prazo === prazo)
            if (!doPrazo.length) return null
            return (
              <div key={prazo} className="checklist__grupo">
                <h3>
                  {NOME_PRAZO[prazo]}
                  {respostas.data && (
                    <span className="checklist__data numero">
                      {prazo === 'dia' ? formatarDataCurta(dataDoPrazo(respostas.data, prazo)) : `a partir de ${formatarDataCurta(dataDoPrazo(respostas.data, prazo))}`}
                    </span>
                  )}
                </h3>
                <ul>
                  {doPrazo.map((t) => {
                    const feito = marcados.has(t.id)
                    return (
                      <li key={t.id}>
                        <Faisca bloco quantidade={8} raio={34}>
                          <label className="tarefa" data-feito={feito ? '' : undefined}>
                            <input type="checkbox" checked={feito} onChange={(e) => onAlternar(t.id, e.target.checked)} />
                            <span>{t.texto}</span>
                          </label>
                        </Faisca>
                      </li>
                    )
                  })}
                </ul>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
