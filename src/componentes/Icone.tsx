/** Ícones em SVG de traço, sem biblioteca. Decorativos por padrão (aria-hidden). */
const CAMINHOS = {
  seta: 'M5 12h14M13 6l6 6-6 6',
  voltar: 'M19 12H5M11 6l-6 6 6 6',
  check: 'M5 12.5l4.5 4.5L19 7',
  copo: 'M7 3h10l-1 9a4 4 0 01-8 0L7 3zM12 16v5M8 21h8',
  prato: 'M12 21a9 9 0 100-18 9 9 0 000 18zM12 16a4 4 0 100-8 4 4 0 000 8z',
  carteira: 'M3 7h16a2 2 0 012 2v8a2 2 0 01-2 2H3V7zM3 7l12-3v3M16 13h2',
  balao: 'M12 3a6 6 0 016 6c0 4-3 7-6 7s-6-3-6-7a6 6 0 016-6zM12 16l-1 2h2l-1-2zM12 18c0 2 1 2 1 3',
  mapa: 'M12 21s-7-6.2-7-11.5A7 7 0 0112 2.5a7 7 0 017 7C19 14.8 12 21 12 21zM12 12a2.5 2.5 0 100-5 2.5 2.5 0 000 5z',
  lista: 'M9 6h11M9 12h11M9 18h11M4 6l1 1 2-2M4 12l1 1 2-2M4 18l1 1 2-2',
  compartilhar: 'M8 12h8M14 8l4 4-4 4M4 5v14',
  imprimir: 'M7 8V3h10v5M7 17H4v-8h16v8h-3M7 14h10v7H7v-7z',
  editar: 'M4 20h4L19 9l-4-4L4 16v4zM13 7l4 4',
  lixeira: 'M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3',
  externo: 'M14 4h6v6M20 4l-9 9M18 14v6H4V6h6',
  relogio: 'M12 21a9 9 0 100-18 9 9 0 000 18zM12 7v5l3 2',
  pessoas: 'M9 11a4 4 0 100-8 4 4 0 000 8zM2 21a7 7 0 0114 0M17 11a3 3 0 100-6M22 21a5 5 0 00-5-5',
  estrela: 'M12 3l2.6 5.6 6 .7-4.5 4.1 1.2 6L12 16.5 6.7 19.4l1.2-6L3.4 9.3l6-.7L12 3z',
  mais: 'M12 5v14M5 12h14',
  alerta: 'M12 3.5l9 16H3l9-16zM12 10v4M12 17h.01',
} as const

export type NomeIcone = keyof typeof CAMINHOS

interface Props {
  nome: NomeIcone
  tamanho?: number
  rotulo?: string
  className?: string
}

export function Icone({ nome, tamanho = 20, rotulo, className }: Props) {
  return (
    <svg
      width={tamanho}
      height={tamanho}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.9}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      role={rotulo ? 'img' : undefined}
      aria-label={rotulo}
      aria-hidden={rotulo ? undefined : true}
      focusable="false"
    >
      <path d={CAMINHOS[nome]} />
    </svg>
  )
}
