import { useEffect, useRef, useState } from 'react'
import { suavizar } from '../utilitarios/suavizar'

/**
 * Número que sobe contando. Adaptado do CountUp da React Bits (reactbits.dev, MIT + Commons Clause), no modo
 * "count". Usa requestAnimationFrame em vez de GSAP: o componente aparece no plano e no passo a passo, e assim
 * o GSAP (27 kB) não entra no caminho crítico dessas páginas no celular. A curva é a mesma do power3.out.
 * O valor final fica sempre no texto para leitores de tela; a contagem visual é aria-hidden.
 */
interface Props {
  valor: number
  formatar?: (n: number) => string
  duracao?: number
  className?: string
}

const padrao = (n: number) => Math.round(n).toLocaleString('pt-BR')

export function ContaNumero({ valor, formatar = padrao, duracao = 1.1, className }: Props) {
  const anterior = useRef(0)
  const [exibido, setExibido] = useState(valor)

  useEffect(() => {
    const de = anterior.current
    anterior.current = valor
    if (de === valor) return
    const ms = Math.max(duracao, 0) * 1000
    let inicio: number | undefined
    let id = requestAnimationFrame(function passo(agora) {
      inicio ??= agora
      const t = ms === 0 ? 1 : Math.min((agora - inicio) / ms, 1)
      setExibido(t === 1 ? valor : de + (valor - de) * suavizar(t))
      if (t < 1) id = requestAnimationFrame(passo)
    })
    return () => cancelAnimationFrame(id)
  }, [valor, duracao])

  return (
    <span className={`numero ${className ?? ''}`}>
      <span aria-hidden="true">{formatar(exibido)}</span>
      <span className="so-leitor">{formatar(valor)}</span>
    </span>
  )
}
