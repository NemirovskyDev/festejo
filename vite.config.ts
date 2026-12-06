/// <reference types="vitest/config" />
import { readFileSync } from 'node:fs'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

interface RegraVercel {
  source: string
  headers: { key: string; value: string }[]
}

/**
 * Cabeçalhos de segurança da Vercel (vercel.json, regra "/(.*)"), reaplicados no `vite preview`:
 * assim a CSP é testada localmente exatamente como vai para produção, com uma fonte só.
 */
function cabecalhosDaVercel(): Record<string, string> {
  const config = JSON.parse(readFileSync(new URL('./vercel.json', import.meta.url), 'utf8')) as { headers?: RegraVercel[] }
  const regra = config.headers?.find((h) => h.source === '/(.*)')
  return Object.fromEntries((regra?.headers ?? []).map((h) => [h.key, h.value]))
}

// https://vite.dev/config/
// Sem pré-carregar rotas e fontes no HTML de propósito: medido em HTTP/2 (como na Vercel), com o Lighthouse
// no celular, o pré-carregamento piorou o LCP (plano 2,3 → 2,8–3,0 s), porque tira banda do pacote principal.
export default defineConfig({
  plugins: [react()],
  build: {
    // Leaflet e as páginas internas carregam sob demanda; o resto vai no pacote principal.
    chunkSizeWarningLimit: 600,
  },
  preview: {
    headers: cabecalhosDaVercel(),
  },
  test: {
    environment: 'node',
    include: ['src/**/*.test.ts', 'src/**/*.test.tsx'],
  },
})
