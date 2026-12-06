import { useEffect, useRef, useState } from 'react'
import { pedirDecoracao, type ResultadoDecoracao } from '../../../servicos/agente'
import { formatarReais } from '../../../dominio/calculo'
import type { Ideia } from '../../../dominio/decoracao'
import type { Respostas } from '../../../dominio/tipos'
import { Icone } from '../../../componentes/Icone'

interface Props {
  respostas: Respostas
  /** Ideias já guardadas no plano: se existirem, a IA não é chamada de novo. */
  salvas?: Ideia[]
  origemSalva?: 'ia' | 'reserva'
  onIdeias: (r: ResultadoDecoracao) => void
}

const faixa = (i: Ideia) => (i.custoMin === i.custoMax ? formatarReais(i.custoMin) : `${formatarReais(i.custoMin)} a ${formatarReais(i.custoMax)}`)

export function SecaoDecoracao({ respostas, salvas, origemSalva, onIdeias }: Props) {
  const [resultado, setResultado] = useState<ResultadoDecoracao | null>(salvas?.length ? { ideias: salvas, origem: origemSalva ?? 'reserva' } : null)

  // Em ref: uma função nova do pai a cada render não pode cancelar o pedido que está em andamento.
  const aoReceber = useRef(onIdeias)
  useEffect(() => {
    aoReceber.current = onIdeias
  }, [onIdeias])

  useEffect(() => {
    if (resultado) return
    const controle = new AbortController()
    // pedirDecoracao nunca rejeita: sem IA, sem rede ou com resposta inválida, devolve as ideias prontas.
    void pedirDecoracao(respostas, controle.signal).then((r) => {
      if (controle.signal.aborted) return
      setResultado(r)
      aoReceber.current(r)
    })
    return () => controle.abort()
  }, [resultado, respostas])

  return (
    <section id="decoracao" className="plano-secao" aria-labelledby="titulo-decoracao">
      <div className="plano-secao__cabeca">
        <h2 id="titulo-decoracao">Decoração</h2>
        <p>Ideias que combinam com o tipo de festa, com materiais e uma faixa de custo.</p>
        {resultado?.origem === 'ia' && (
          <span className="selo">
            <Icone nome="estrela" tamanho={12} />
            Sugestões da IA
          </span>
        )}
      </div>
      <div className="plano-secao__corpo" aria-busy={!resultado}>
        {!resultado ? (
          <>
            <p className="decoracao__carregando" role="status">
              Separando ideias de decoração…
            </p>
            <ul className="decoracao" aria-hidden="true">
              {[0, 1, 2].map((n) => (
                <li key={n} className="ideia ideia--esqueleto" />
              ))}
            </ul>
          </>
        ) : (
          <ul className="decoracao">
            {resultado.ideias.map((i) => (
              <li key={i.titulo} className="ideia">
                <h3>{i.titulo}</h3>
                <p>{i.descricao}</p>
                <p className="ideia__rotulo">Materiais</p>
                <ul className="ideia__materiais">
                  {i.materiais.map((m) => (
                    <li key={m}>{m}</li>
                  ))}
                </ul>
                <p className="ideia__custo numero">{faixa(i)}</p>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  )
}
