import {
  Children,
  isValidElement,
  useLayoutEffect,
  useRef,
  useState,
  type ReactElement,
  type ReactNode,
} from 'react'
import { Icone } from './Icone'
import './Passos.css'

/**
 * Passo a passo com indicador deslizante e transição entre etapas.
 * Adaptado do Stepper da React Bits (reactbits.dev, MIT + Commons Clause): mesmo mecanismo de
 * "glider" e de animação com a Web Animations API, sem a biblioteca de ícones, só no layout
 * horizontal numerado, controlado pelo pai e com as cores do Festejo.
 */

export interface PassoProps {
  titulo: string
  children?: ReactNode
}

export function Passo({ children }: PassoProps) {
  return <div className="passos__passo">{children}</div>
}

interface Props {
  children: ReactNode
  /** Passo atual, começando em 1. */
  passo: number
  /** Maior passo já alcançado: os indicadores só deixam voltar até ele. */
  alcancado: number
  onIrPara: (passo: number) => void
  onAvancar: () => void
  onVoltar: () => void
  textoAvancar?: string
  textoConcluir?: string
  ocupado?: boolean
  textoOcupado?: string
}

const MOLA =
  'linear(0, 0.0603, 0.2033, 0.3821, 0.5633, 0.7258, 0.8584, 0.9574, 1.0242, 1.0634, 1.0809, 1.0828, 1.0747, 1.0613, 1.046, 1.0313, 1.0186, 1.0085, 1.0012, 0.9965, 0.994, 0.9931, 0.9933, 0.9941, 0.9953, 0.9966, 0.9978, 0.9988, 1)'

const curva = () =>
  typeof CSS !== 'undefined' && CSS.supports?.('transition-timing-function', 'linear(0, 1)') ? MOLA : 'cubic-bezier(0.34, 1.4, 0.64, 1)'

export function Passos({
  children,
  passo,
  alcancado,
  onIrPara,
  onAvancar,
  onVoltar,
  textoAvancar = 'Continuar',
  textoConcluir = 'Concluir',
  ocupado = false,
  textoOcupado = 'Aguarde…',
}: Props) {
  const etapas = Children.toArray(children).filter(isValidElement) as ReactElement<PassoProps>[]
  const total = etapas.length
  const atual = Math.min(Math.max(passo, 1), total)
  const ultimo = atual === total

  const trilhaRef = useRef<HTMLDivElement>(null)
  const deslizanteRef = useRef<HTMLSpanElement>(null)
  const marcadoresRef = useRef<(HTMLButtonElement | null)[]>([])
  const raizRef = useRef<HTMLDivElement>(null)
  const painelRef = useRef<HTMLDivElement>(null)
  const anteriorRef = useRef(atual)
  const posicionadoRef = useRef(false)
  const [compacto, setCompacto] = useState(false)

  // Em telas estreitas os títulos somem e ficam só os números.
  useLayoutEffect(() => {
    const trilha = trilhaRef.current
    if (!trilha) return
    const medir = () => setCompacto(trilha.clientWidth < 520)
    medir()
    const obs = new ResizeObserver(medir)
    obs.observe(trilha)
    return () => obs.disconnect()
  }, [])

  // Desliza o destaque até o passo atual.
  useLayoutEffect(() => {
    const deslizante = deslizanteRef.current
    const trilha = trilhaRef.current
    if (!deslizante || !trilha) return
    const posicionar = (animar: boolean) => {
      const alvo = marcadoresRef.current[atual - 1]
      if (!alvo) return
      const c = curva()
      deslizante.style.transition = animar ? `transform 560ms ${c}, width 560ms ${c}` : 'none'
      deslizante.style.transform = `translate3d(${alvo.offsetLeft}px, ${alvo.offsetTop}px, 0)`
      deslizante.style.width = `${alvo.offsetWidth}px`
      deslizante.style.height = `${alvo.offsetHeight}px`
      deslizante.style.opacity = '1'
    }
    posicionar(posicionadoRef.current)
    posicionadoRef.current = true
    const obs = new ResizeObserver(() => posicionar(false))
    obs.observe(trilha)
    return () => obs.disconnect()
  }, [atual, compacto])

  // Anima a troca de conteúdo e leva o foco para o novo passo.
  useLayoutEffect(() => {
    const painel = painelRef.current
    const anterior = anteriorRef.current
    anteriorRef.current = atual
    if (!painel || anterior === atual) return
    const direcao = atual > anterior ? 1 : -1
    if (typeof painel.animate === 'function') {
      painel.animate([{ transform: `translateX(${direcao * 36}px)` }, { transform: 'none' }], { duration: 560, easing: curva() })
      painel.animate([{ opacity: 0 }, { opacity: 0, offset: 0.2 }, { opacity: 1 }], { duration: 420, easing: 'ease-out' })
    }
    painel.querySelector<HTMLElement>('h2, legend')?.focus({ preventScroll: true })
    // No celular a pessoa rola a lista até o fim antes de tocar em "Continuar" (na barra fixa). O passo novo
    // costuma ser mais curto e a página fica presa lá embaixo, com o título atrás do cabeçalho: volta para o
    // início do passo a passo. O scroll-padding-top do html desconta a altura do cabeçalho.
    const raiz = raizRef.current
    if (raiz) {
      const folga = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0
      if (raiz.getBoundingClientRect().top < folga) raiz.scrollIntoView({ block: 'start' })
    }
  }, [atual])

  return (
    <div ref={raizRef} className="passos">
      <nav aria-label="Etapas do plano">
        <div ref={trilhaRef} className="passos__trilha">
          <span ref={deslizanteRef} className="passos__deslizante" aria-hidden="true" />
          {etapas.map((etapa, i) => {
            const n = i + 1
            const estado = n < atual ? 'feito' : n === atual ? 'atual' : 'futuro'
            const podeIr = n !== atual && n <= alcancado
            return (
              <button
                key={n}
                ref={(el) => {
                  marcadoresRef.current[i] = el
                }}
                type="button"
                className="passos__marcador"
                data-estado={estado}
                aria-current={n === atual ? 'step' : undefined}
                disabled={!podeIr || ocupado}
                onClick={() => onIrPara(n)}
              >
                {/* Nome acessível vem do conteúdo (e contém o texto visível): "Passo 1 de 4: Tipo, concluído". */}
                <span className="so-leitor">Passo </span>
                <span className="passos__numero" data-estado={estado}>
                  {estado === 'feito' ? (
                    <>
                      <Icone nome="check" tamanho={14} />
                      <span className="so-leitor">{n}</span>
                    </>
                  ) : (
                    n
                  )}
                </span>
                <span className="so-leitor"> de {total}: </span>
                <span className={compacto ? 'so-leitor' : 'passos__titulo'}>{etapa.props.titulo}</span>
                {estado === 'feito' && <span className="so-leitor">, concluído</span>}
              </button>
            )
          })}
        </div>
      </nav>

      <p className="passos__contador" aria-live="polite">
        Passo {atual} de {total}
      </p>

      <div ref={painelRef} className="passos__painel">
        {etapas[atual - 1]}
      </div>

      <div className="passos__rodape">
        <button
          type="button"
          className="botao botao--contorno"
          onClick={onVoltar}
          disabled={ocupado}
          data-oculto={atual <= 1 ? '' : undefined}
          tabIndex={atual <= 1 ? -1 : undefined}
          aria-hidden={atual <= 1 ? true : undefined}
        >
          <Icone nome="voltar" tamanho={18} />
          Voltar
        </button>
        <button type="button" className="botao botao--principal" onClick={onAvancar} disabled={ocupado} aria-busy={ocupado}>
          {ocupado ? textoOcupado : ultimo ? textoConcluir : textoAvancar}
          {!ocupado && <Icone nome={ultimo ? 'check' : 'seta'} tamanho={18} />}
        </button>
      </div>
    </div>
  )
}
