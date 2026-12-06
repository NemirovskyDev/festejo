import { useId, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { calcularPlano, formatarReais } from '../../dominio/calculo'
import { ALCOOL_PADRAO, MAX_CONVIDADOS, NOME_TIPO, TIPOS_FESTA, type TipoFesta } from '../../dominio/constantes'
import type { Respostas } from '../../dominio/tipos'
import { ContaNumero } from '../../componentes/ContaNumero'
import './PreviaAoVivo.css'

/** Itens que a prévia mostra para cada tipo de festa (os mais reconhecíveis). */
const DESTAQUES: Record<TipoFesta, string[]> = {
  churrasco: ['carne', 'cerveja', 'refrigerante'],
  aniversario: ['salgados', 'docinhos', 'refrigerante'],
  infantil: ['salgados', 'docinhos', 'suco'],
  casamento: ['salgados', 'espumante', 'bolo'],
  quinze: ['salgados', 'docinhos', 'bolo'],
  cha_bebe: ['salgados', 'docinhos', 'bolo'],
  confraternizacao: ['salgados', 'cerveja', 'refrigerante'],
  outra: ['salgados', 'docinhos', 'refrigerante'],
}

/**
 * A assinatura do herói: a pessoa muda o tipo e o número de convidados e vê o plano mudar na hora.
 * Usa exatamente as mesmas fórmulas do plano completo.
 */
export function PreviaAoVivo() {
  const id = useId()
  const [tipo, setTipo] = useState<TipoFesta>('churrasco')
  const [textoConvidados, setTextoConvidados] = useState('40')
  const convidados = Number(textoConvidados)
  const valido = Number.isInteger(convidados) && convidados >= 1 && convidados <= MAX_CONVIDADOS

  const [ultimoValido, setUltimoValido] = useState(40)
  if (valido && convidados !== ultimoValido) setUltimoValido(convidados)

  const plano = useMemo(() => {
    const r: Respostas = {
      tipo,
      adultos: ultimoValido,
      criancas: 0,
      duracao: 4,
      alcool: ALCOOL_PADRAO[tipo],
      local: { modo: 'tenho', endereco: 'Rio de Janeiro' },
    }
    return calcularPlano(r)
  }, [tipo, ultimoValido])

  const destaques = DESTAQUES[tipo]
    .map((d) => plano.itens.find((i) => i.id === d))
    .filter((i) => i !== undefined)

  return (
    <section className="previa sobre-escuro" aria-labelledby={`${id}-titulo`}>
      <div className="previa__topo">
        <h2 id={`${id}-titulo`} className="previa__titulo">
          Faça um teste
        </h2>
        <span className="previa__selo">Prévia</span>
      </div>

      <div className="previa__campos">
        <div className="previa__campo">
          <label htmlFor={`${id}-tipo`}>Tipo de festa</label>
          <select id={`${id}-tipo`} value={tipo} onChange={(e) => setTipo(e.target.value as TipoFesta)}>
            {TIPOS_FESTA.filter((t) => t !== 'outra').map((t) => (
              <option key={t} value={t}>
                {NOME_TIPO[t]}
              </option>
            ))}
          </select>
        </div>
        <div className="previa__campo">
          <label htmlFor={`${id}-convidados`}>Convidados</label>
          <input
            id={`${id}-convidados`}
            type="number"
            inputMode="numeric"
            min={1}
            max={MAX_CONVIDADOS}
            step={1}
            value={textoConvidados}
            onChange={(e) => setTextoConvidados(e.target.value)}
            aria-invalid={!valido}
            aria-describedby={`${id}-erro`}
          />
        </div>
      </div>
      <p id={`${id}-erro`} className="previa__erro" role={valido ? undefined : 'alert'}>
        {valido ? '' : `Use um número entre 1 e ${MAX_CONVIDADOS.toLocaleString('pt-BR')}.`}
      </p>

      <div aria-live="polite" aria-atomic="true">
        <p className="previa__rotulo">Estimativa da festa</p>
        <p className="previa__total">
          <ContaNumero valor={plano.orcamento.total} formatar={formatarReais} />
        </p>
        <ul className="previa__itens">
          {destaques.map((i) => (
            <li key={i.id}>
              <span>{i.nome.split(' (')[0]}</span>
              <strong className="numero">{i.texto}</strong>
            </li>
          ))}
        </ul>
      </div>

      <Link to={`/planejar?tipo=${tipo}&convidados=${ultimoValido}`} className="botao botao--principal previa__acao">
        Montar o plano completo
      </Link>
    </section>
  )
}
