import { describe, it, expect } from 'vitest'
import { calcularDesvio, estaFueraDeUmbral } from '@/lib/calibracion'

describe('calcularDesvio', () => {
  it('retorna 0 si no hay promedio', () => {
    expect(calcularDesvio(8, null)).toBe(0)
  })

  it('calcula desvío positivo', () => {
    expect(calcularDesvio(9, 6)).toBe(3)
  })

  it('calcula desvío negativo', () => {
    expect(calcularDesvio(4, 7)).toBe(-3)
  })

  it('retorna 0 si el puntaje es igual al promedio', () => {
    expect(calcularDesvio(5, 5)).toBe(0)
  })
})

describe('estaFueraDeUmbral', () => {
  it('retorna false si no hay promedio', () => {
    expect(estaFueraDeUmbral(8, null, 2)).toBe(false)
  })

  it('retorna true si el desvío supera el umbral positivamente', () => {
    expect(estaFueraDeUmbral(9, 5, 2)).toBe(true)
  })

  it('retorna true si el desvío supera el umbral negativamente', () => {
    expect(estaFueraDeUmbral(2, 6, 2)).toBe(true)
  })

  it('retorna false si el desvío está dentro del umbral', () => {
    expect(estaFueraDeUmbral(6, 5, 2)).toBe(false)
  })

  it('retorna false si el desvío es exactamente igual al umbral (no estricto)', () => {
    expect(estaFueraDeUmbral(7, 5, 2)).toBe(false)
  })

  it('retorna true con umbral de 0.5', () => {
    expect(estaFueraDeUmbral(8.5, 7, 0.5)).toBe(true)
  })
})
