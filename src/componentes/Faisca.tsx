import { useEffect, useRef, type ReactNode } from 'react'

/**
 * Faíscas douradas no clique. Adaptado do ClickSpark da React Bits (reactbits.dev, MIT + Commons Clause):
 * mantém o desenho em canvas e a curva "ease-out", com só as formas que o Festejo usa (traço e estrela).
 * É puramente decorativo: o canvas é aria-hidden e não captura cliques.
 */
interface Props {
  children: ReactNode
  cores?: string[]
  quantidade?: number
  raio?: number
  duracaoMs?: number
  forma?: 'traco' | 'estrela'
  className?: string
  /** Ocupa a linha inteira (itens de lista); o padrão é inline-block (botões). */
  bloco?: boolean
}

interface Particula {
  angulo: number
  alcance: number
  escala: number
  cor: string
}

const easeSaida = (t: number) => 1 - Math.pow(1 - t, 3)
// Fora do componente: um array novo a cada render reiniciaria o efeito do canvas.
const CORES_PADRAO = ['#C9A227', '#E3C766', '#0F1B3D']

function estrela(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, rot: number) {
  const pinca = r * 0.16
  ctx.beginPath()
  ctx.moveTo(x + Math.cos(rot) * r, y + Math.sin(rot) * r)
  for (let i = 1; i <= 4; i++) {
    const a = rot + (i * Math.PI) / 2
    const meio = a - Math.PI / 4
    ctx.quadraticCurveTo(x + Math.cos(meio) * pinca, y + Math.sin(meio) * pinca, x + Math.cos(a) * r, y + Math.sin(a) * r)
  }
  ctx.closePath()
}

export function Faisca({
  children,
  cores = CORES_PADRAO,
  quantidade = 10,
  raio = 42,
  duracaoMs = 560,
  forma = 'traco',
  className,
  bloco = false,
}: Props) {
  const raizRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const raiz = raizRef.current
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (!raiz || !canvas || !ctx) return

    let estouros: { x: number; y: number; inicio: number; particulas: Particula[] }[] = []
    let quadro = 0

    const ajustar = () => {
      const { width, height } = raiz.getBoundingClientRect()
      const ratio = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.ceil((width + raio * 4) * ratio)
      canvas.height = Math.ceil((height + raio * 4) * ratio)
      canvas.style.width = `${width + raio * 4}px`
      canvas.style.height = `${height + raio * 4}px`
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0)
    }
    ajustar()
    const observador = new ResizeObserver(ajustar)
    observador.observe(raiz)

    const desenhar = (agora: number) => {
      quadro = 0
      const ratio = Math.min(window.devicePixelRatio || 1, 2)
      ctx.clearRect(0, 0, canvas.width / ratio, canvas.height / ratio)
      estouros = estouros.filter((e) => agora - e.inicio < duracaoMs)
      for (const e of estouros) {
        const p = (agora - e.inicio) / duracaoMs
        const t = easeSaida(p)
        ctx.globalAlpha = 1 - p
        for (const part of e.particulas) {
          const d = raio * part.alcance * t
          const x = e.x + Math.cos(part.angulo) * d
          const y = e.y + Math.sin(part.angulo) * d
          ctx.strokeStyle = part.cor
          ctx.fillStyle = part.cor
          if (forma === 'estrela') {
            estrela(ctx, x, y, 6 * part.escala * Math.sin(Math.PI * Math.min(p * 1.1, 1)), part.angulo + p)
            ctx.fill()
          } else {
            const comprimento = 12 * part.escala * Math.pow(1 - p, 1.6)
            ctx.lineWidth = 2.2 * part.escala
            ctx.lineCap = 'round'
            ctx.beginPath()
            ctx.moveTo(x, y)
            ctx.lineTo(x + Math.cos(part.angulo) * comprimento, y + Math.sin(part.angulo) * comprimento)
            ctx.stroke()
          }
        }
      }
      ctx.globalAlpha = 1
      if (estouros.length) quadro = requestAnimationFrame(desenhar)
    }

    let ultimo = 0
    const aoClicar = (evento: MouseEvent) => {
      // Clicar num <label> gera dois cliques (o do rótulo e o repassado ao input): só o primeiro solta faísca.
      if (evento.timeStamp - ultimo < 60) return
      ultimo = evento.timeStamp
      const caixa = raiz.getBoundingClientRect()
      // Clique pelo teclado (detail 0) não tem coordenada: a faísca sai do centro do elemento.
      const x = (evento.detail === 0 ? caixa.width / 2 : evento.clientX - caixa.left) + raio * 2
      const y = (evento.detail === 0 ? caixa.height / 2 : evento.clientY - caixa.top) + raio * 2
      const deslocamento = Math.random() * Math.PI
      estouros.push({
        x,
        y,
        inicio: performance.now(),
        particulas: Array.from({ length: quantidade }, (_, i) => ({
          angulo: deslocamento + (i / quantidade) * Math.PI * 2 + (Math.random() - 0.5) * 0.3,
          alcance: 0.85 + Math.random() * 0.3,
          escala: 0.85 + Math.random() * 0.3,
          cor: cores[i % cores.length] ?? '#C9A227',
        })),
      })
      if (estouros.length > 16) estouros.shift()
      if (!quadro) quadro = requestAnimationFrame(desenhar)
    }

    raiz.addEventListener('click', aoClicar)
    return () => {
      raiz.removeEventListener('click', aoClicar)
      observador.disconnect()
      cancelAnimationFrame(quadro)
    }
  }, [cores, quantidade, raio, duracaoMs, forma])

  return (
    <div ref={raizRef} className={className} style={{ position: 'relative', display: bloco ? 'block' : 'inline-block' }}>
      {children}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        style={{ position: 'absolute', left: -raio * 2, top: -raio * 2, pointerEvents: 'none', zIndex: 2 }}
      />
    </div>
  )
}
