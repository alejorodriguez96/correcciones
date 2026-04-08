import { describe, it, expect } from 'vitest'
import { calcularNotaCalculada } from '@/lib/calculos'

describe('calcularNotaCalculada', () => {
  it('retorna null si no hay puntajes ingresados', () => {
    expect(calcularNotaCalculada([null, null])).toBeNull()
  })

  it('retorna null si el array está vacío', () => {
    expect(calcularNotaCalculada([])).toBeNull()
  })

  it('suma los puntajes ingresados', () => {
    expect(calcularNotaCalculada([10, -2, -3])).toBe(5)
  })

  it('retorna 0 cuando la suma es negativa', () => {
    expect(calcularNotaCalculada([-5, -3])).toBe(0)
  })

  it('ignora los puntajes null en la suma', () => {
    expect(calcularNotaCalculada([10, null, -2])).toBe(8)
  })

  it('retorna el valor exacto cuando hay un único puntaje positivo', () => {
    expect(calcularNotaCalculada([10])).toBe(10)
  })

  it('retorna 0 si la suma da exactamente 0', () => {
    expect(calcularNotaCalculada([5, -5])).toBe(0)
  })
})
