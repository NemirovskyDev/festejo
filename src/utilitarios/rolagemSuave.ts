import Lenis from 'lenis'
import 'lenis/dist/lenis.css'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

/**
 * Rolagem suave (Lenis) rodando no relógio do GSAP, para o ScrollTrigger ficar em sincronia.
 * Fica num módulo próprio, carregado sob demanda pelo Layout: assim o GSAP e a Lenis saem do pacote
 * principal e o plano e o passo a passo aparecem mais cedo no celular. Até ele chegar, a rolagem é a nativa.
 */
gsap.registerPlugin(ScrollTrigger)

/** Liga a rolagem suave e devolve a função que desliga. */
export function ligarRolagemSuave(): () => void {
  const lenis = new Lenis({ anchors: true })
  lenis.on('scroll', ScrollTrigger.update)
  const avancar = (tempo: number) => lenis.raf(tempo * 1000) // o ticker do GSAP dá segundos; a Lenis quer ms
  gsap.ticker.add(avancar)
  gsap.ticker.lagSmoothing(0)
  return () => {
    gsap.ticker.remove(avancar)
    lenis.destroy()
  }
}

/** Recalcula as posições dos gatilhos de rolagem (depois de trocar de página ou de mudar a altura). */
export function atualizarGatilhos(): void {
  ScrollTrigger.refresh()
}
