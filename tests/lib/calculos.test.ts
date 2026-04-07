import { describe, it, expect } from 'vitest'
import { calcularNotaFinal } from '@/lib/calculos'

describe('calcularNotaFinal', () => {
  it('retorna null para TP cualitativo', () => {
    expect(
      calcularNotaFinal({ tipoEvaluacion: 'CUALITATIVA', notaMaxima: null, items: [] })
    ).toBeNull()
  })

  it('retorna null si no hay nota máxima en TP numérico', () => {
    expect(
      calcularNotaFinal({
        tipoEvaluacion: 'NUMERICA',
        notaMaxima: null,
        items: [{ tipo: 'NUMERICO', peso: 1, puntaje: 8, puntajeMaximo: 10 }],
      })
    ).toBeNull()
  })

  it('retorna null si no hay ítems', () => {
    expect(
      calcularNotaFinal({ tipoEvaluacion: 'NUMERICA', notaMaxima: 10, items: [] })
    ).toBeNull()
  })

  it('retorna null si algún ítem numérico no tiene puntaje', () => {
    expect(
      calcularNotaFinal({
        tipoEvaluacion: 'NUMERICA',
        notaMaxima: 10,
        items: [{ tipo: 'NUMERICO', peso: 1, puntaje: null, puntajeMaximo: 10 }],
      })
    ).toBeNull()
  })

  it('calcula nota para TP numérico con un ítem perfecto', () => {
    // (10/10 * 1) * 10 = 10
    expect(
      calcularNotaFinal({
        tipoEvaluacion: 'NUMERICA',
        notaMaxima: 10,
        items: [{ tipo: 'NUMERICO', peso: 1, puntaje: 10, puntajeMaximo: 10 }],
      })
    ).toBe(10)
  })

  it('calcula nota para TP numérico con un ítem parcial', () => {
    // (8/10 * 1) * 10 = 8
    expect(
      calcularNotaFinal({
        tipoEvaluacion: 'NUMERICA',
        notaMaxima: 10,
        items: [{ tipo: 'NUMERICO', peso: 1, puntaje: 8, puntajeMaximo: 10 }],
      })
    ).toBe(8)
  })

  it('calcula nota con múltiples ítems numéricos', () => {
    // (9/10 * 0.6 + 5/10 * 0.4) * 10 = (0.54 + 0.2) * 10 = 7.4
    const resultado = calcularNotaFinal({
      tipoEvaluacion: 'NUMERICA',
      notaMaxima: 10,
      items: [
        { tipo: 'NUMERICO', peso: 0.6, puntaje: 9, puntajeMaximo: 10 },
        { tipo: 'NUMERICO', peso: 0.4, puntaje: 5, puntajeMaximo: 10 },
      ],
    })
    expect(resultado).toBeCloseTo(7.4, 1)
  })

  it('para TP mixto solo considera ítems numéricos, normalizando pesos', () => {
    // Solo ítems numéricos: peso 0.7 → suma = 0.7
    // (8/10) * (0.7/0.7) * 10 = 8
    const resultado = calcularNotaFinal({
      tipoEvaluacion: 'MIXTA',
      notaMaxima: 10,
      items: [
        { tipo: 'NUMERICO', peso: 0.7, puntaje: 8, puntajeMaximo: 10 },
        { tipo: 'CUALITATIVO', peso: 0.3, puntaje: null, puntajeMaximo: null },
      ],
    })
    expect(resultado).toBeCloseTo(8, 1)
  })

  it('retorna null si TP mixto no tiene ítems numéricos', () => {
    expect(
      calcularNotaFinal({
        tipoEvaluacion: 'MIXTA',
        notaMaxima: 10,
        items: [{ tipo: 'CUALITATIVO', peso: 1, puntaje: null, puntajeMaximo: null }],
      })
    ).toBeNull()
  })
})
