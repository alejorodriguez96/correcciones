import { describe, it, expect } from 'vitest'
import { generarTextoMarkdown } from '@/lib/markdown'

const correccionBase = {
  tp: { titulo: 'TP3 - Manejo de excepciones', tipoEvaluacion: 'NUMERICA' as const },
  alumno: { nombre: 'María García', legajo: '12345' },
  correccion: {
    comentarioGeneral: 'Buen trabajo en general, faltó manejo de casos borde.',
    notaFinal: 8.5,
    items: [
      {
        itemRubrica: { titulo: 'Manejo de errores', tipo: 'NUMERICO' as const },
        puntaje: 9,
        puntajeMaximo: 10,
        comentario: 'Muy bien implementado.',
      },
      {
        itemRubrica: { titulo: 'Casos borde', tipo: 'NUMERICO' as const },
        puntaje: 7,
        puntajeMaximo: 10,
        comentario: null,
      },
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

  it('incluye los ítems numéricos con puntaje en formato puntaje/max', () => {
    const texto = generarTextoMarkdown(correccionBase)
    expect(texto).toContain('Manejo de errores')
    expect(texto).toContain('9/10')
    expect(texto).toContain('Casos borde')
    expect(texto).toContain('7/10')
  })

  it('incluye comentario de ítem cuando existe', () => {
    expect(generarTextoMarkdown(correccionBase)).toContain('Muy bien implementado.')
  })

  it('incluye el comentario general', () => {
    expect(generarTextoMarkdown(correccionBase)).toContain('Buen trabajo en general')
  })

  it('incluye la nota final', () => {
    expect(generarTextoMarkdown(correccionBase)).toContain('8.5')
  })

  it('maneja ítem sin comentario sin romper', () => {
    const texto = generarTextoMarkdown(correccionBase)
    // No debe haber doble salto ni crash
    expect(texto).toContain('Casos borde')
  })

  it('no incluye nota final si es null', () => {
    const entrada = {
      ...correccionBase,
      correccion: { ...correccionBase.correccion, notaFinal: null },
    }
    expect(generarTextoMarkdown(entrada)).not.toContain('Nota final:')
  })
})
