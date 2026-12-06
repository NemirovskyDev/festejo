import { describe, expect, it } from 'vitest'
import { suavizar } from '../utilitarios/suavizar'

describe('suavizar (power3.out)', () => {
  it('começa em 0 e termina em 1', () => {
    expect(suavizar(0)).toBe(0)
    expect(suavizar(1)).toBe(1)
  })

  it('anda mais rápido no começo do que no fim', () => {
    expect(suavizar(0.5)).toBeCloseTo(0.875)
    expect(suavizar(0.1) - suavizar(0)).toBeGreaterThan(suavizar(1) - suavizar(0.9))
  })
})
