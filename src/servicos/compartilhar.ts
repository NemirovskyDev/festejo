import { RespostasSchema, type Respostas } from '../dominio/tipos'

/**
 * Link de compartilhamento: as respostas vão codificadas no fragmento (#) da URL.
 * O fragmento nunca é enviado a servidor nenhum, então o endereço da festa não sai do navegador
 * de quem abre o link. Quem recebe recalcula o plano com as mesmas fórmulas.
 */

const LIMITE_FRAGMENTO = 4000

function paraBase64Url(texto: string): string {
  const bytes = new TextEncoder().encode(texto)
  let bin = ''
  for (const b of bytes) bin += String.fromCharCode(b)
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

function deBase64Url(codigo: string): string {
  const b64 = codigo.replace(/-/g, '+').replace(/_/g, '/')
  const bin = atob(b64 + '='.repeat((4 - (b64.length % 4)) % 4))
  const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0))
  return new TextDecoder('utf-8', { fatal: true }).decode(bytes)
}

export function codificarRespostas(r: Respostas): string {
  return paraBase64Url(JSON.stringify(RespostasSchema.parse(r)))
}

/** Devolve null para qualquer fragmento inválido, adulterado ou grande demais. */
export function decodificarRespostas(fragmento: string): Respostas | null {
  const codigo = fragmento.replace(/^#/, '')
  if (!codigo || codigo.length > LIMITE_FRAGMENTO || !/^[A-Za-z0-9_-]+$/.test(codigo)) return null
  try {
    const r = RespostasSchema.safeParse(JSON.parse(deBase64Url(codigo)))
    return r.success ? r.data : null
  } catch {
    return null
  }
}

export function linkCompartilhavel(r: Respostas, origem: string): string {
  return `${origem}/plano/compartilhado#${codificarRespostas(r)}`
}
