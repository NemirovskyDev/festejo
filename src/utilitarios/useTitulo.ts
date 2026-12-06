import { useEffect } from 'react'

/** Atualiza o título da aba a cada página (leitores de tela anunciam a troca). */
export function useTitulo(titulo: string) {
  useEffect(() => {
    document.title = titulo
  }, [titulo])
}
