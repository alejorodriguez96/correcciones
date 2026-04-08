import { describe, it, expect } from 'vitest'
import { generarTextoMarkdown } from '@/lib/markdown'

const correccionBase = {
  tp: { titulo: 'TP3 - Manejo de excepciones' },
  alumno: { nombre: 'María García', legajo: '12345' },
  correccion: {
    comentarioGeneral: 'Buen trabajo en general, faltó manejo de casos borde.',
    notaSugerida: 8.5,
    notaCalculada: 7,
    items: [
      { titulo: 'Manejo de errores', puntaje: 9, comentario: 'Muy bien implementado.' },
      { titulo: 'Casos borde', puntaje: -2, comentario: null },
    ],
  },
}

describe('generarTextoMarkdown', () => {
  it('incluye el título del TP', () => {
    expect(generarTextoMarkdown(correccionBase)).toContain('TP3 - Manejo de excepciones')
  })

  it('incluye nombre y legajo del alumno', () => {
    const texto = generarTextoMarkdown(correccionBase)
    expect(texto).toContain('María García')
    expect(texto).toContain('12345')
  })

  it('incluye los ítems con su puntaje', () => {
    const texto = generarTextoMarkdown(correccionBase)
    expect(texto).toContain('Manejo de errores')
    expect(texto).toContain('9')
    expect(texto).toContain('Casos borde')
    expect(texto).toContain('-2')
  })

  it('incluye comentario de ítem cuando existe', () => {
    expect(generarTextoMarkdown(correccionBase)).toContain('Muy bien implementado.')
  })

  it('incluye el comentario general', () => {
    expect(generarTextoMarkdown(correccionBase)).toContain('Buen trabajo en general')
  })

  it('muestra notaSugerida cuando está presente', () => {
    expect(generarTextoMarkdown(correccionBase)).toContain('8.5')
  })

  it('muestra notaCalculada cuando no hay notaSugerida', () => {
    const entrada = {
      ...correccionBase,
      correccion: { ...correccionBase.correccion, notaSugerida: null },
    }
    expect(generarTextoMarkdown(entrada)).toContain('7')
  })

  it('no incluye nota si ambas son null', () => {
    const entrada = {
      ...correccionBase,
      correccion: { ...correccionBase.correccion, notaSugerida: null, notaCalculada: null },
    }
    expect(generarTextoMarkdown(entrada)).not.toContain('Nota')
  })

  it('maneja ítem sin comentario sin romper', () => {
    const texto = generarTextoMarkdown(correccionBase)
    expect(texto).toContain('Casos borde')
  })
})
