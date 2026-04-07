type ItemCalculo = {
  tipo: 'NUMERICO' | 'CUALITATIVO'
  peso: number
  puntaje: number | null
  puntajeMaximo: number | null
}

type EntradaCalculo = {
  tipoEvaluacion: 'NUMERICA' | 'CUALITATIVA' | 'MIXTA'
  notaMaxima: number | null
  items: ItemCalculo[]
}

/**
 * Calcula la nota final según el tipo de evaluación.
 * - CUALITATIVA: siempre retorna null (no hay nota numérica).
 * - NUMERICA: Σ(puntaje/max * peso) * notaMaxima sobre todos los ítems.
 * - MIXTA: igual que NUMERICA pero solo con ítems NUMERICO,
 *   normalizando los pesos sobre la suma de pesos numéricos.
 * Retorna null si falta algún dato requerido.
 */
export function calcularNotaFinal(entrada: EntradaCalculo): number | null {
  if (entrada.tipoEvaluacion === 'CUALITATIVA') return null
  if (!entrada.notaMaxima) return null

  const itemsNumericos = entrada.items.filter((i) => i.tipo === 'NUMERICO')
  if (itemsNumericos.length === 0) return null

  const todosTienenPuntaje = itemsNumericos.every(
    (i) => i.puntaje !== null && i.puntajeMaximo !== null && i.puntajeMaximo > 0
  )
  if (!todosTienenPuntaje) return null

  const sumaPesos = itemsNumericos.reduce((acc, i) => acc + i.peso, 0)
  if (sumaPesos === 0) return null

  const sumaPonderada = itemsNumericos.reduce((acc, i) => {
    const fraccion = (i.puntaje! / i.puntajeMaximo!) * (i.peso / sumaPesos)
    return acc + fraccion
  }, 0)

  return Math.round(sumaPonderada * entrada.notaMaxima * 100) / 100
}
