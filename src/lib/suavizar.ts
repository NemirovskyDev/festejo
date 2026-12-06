/** Curva power3.out do GSAP (começa rápido e desacelera no fim), usada pelo ContaNumero sem carregar o GSAP. */
export const suavizar = (t: number) => 1 - (1 - t) ** 3
