import { useRef, type ElementType } from 'react'
import { gsap } from 'gsap'
import { SplitText } from 'gsap/SplitText'
import { useGSAP } from '@gsap/react'

gsap.registerPlugin(SplitText, useGSAP)

/**
 * Título que entra palavra por palavra. Adaptado do SplitText da React Bits (reactbits.dev,
 * MIT + Commons Clause): efeito "rise", disparo no carregamento, divisão por palavras com máscara.
 * O texto nasce visível no HTML; se o GSAP falhar, ele continua lá. As palavras viram spans
 * aria-hidden dentro de um rótulo acessível com a frase inteira.
 */
interface Props {
  texto: string
  id?: string
  como?: ElementType
  className?: string
  atrasoInicial?: number
}

export function TextoDividido({ texto, id, como: Tag = 'h1', className, atrasoInicial = 0.1 }: Props) {
  const ref = useRef<HTMLElement>(null)

  useGSAP(
    () => {
      const el = ref.current
      if (!el) return
      let divisao: SplitText | null = null
      const iniciar = () => {
        divisao = new SplitText(el, { type: 'words', mask: 'words', wordsClass: 'palavra', aria: 'auto' })
        gsap.from(divisao.words, {
          yPercent: 110,
          opacity: 0,
          duration: 0.9,
          ease: 'power3.out',
          stagger: 0.06,
          delay: atrasoInicial,
        })
      }
      // Divide só depois das fontes: medir com a fonte reserva quebraria as linhas no lugar errado.
      let ativo = true
      void document.fonts.ready.then(() => {
        if (ativo) iniciar()
      })
      return () => {
        ativo = false
        divisao?.revert()
      }
    },
    { scope: ref, dependencies: [texto] },
  )

  return (
    <Tag ref={ref} id={id} className={className}>
      {texto}
    </Tag>
  )
}
