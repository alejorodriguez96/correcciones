type ItemMarkdown = {
  itemRubrica: { titulo: string; tipo: 'NUMERICO' | 'CUALITATIVO' }
  puntaje: number | null
  puntajeMaximo: number | null
  comentario: string | null
}

type EntradaMarkdown = {
  tp: { titulo: string; tipoEvaluacion: 'NUMERICA' | 'CUALITATIVA' | 'MIXTA' }
  alumno: { nombre: string; legajo: string }
  correccion: {
    comentarioGeneral: string | null
    notaFinal: number | null
    items: ItemMarkdown[]
  }
}

export function generarTextoMarkdown(entrada: EntradaMarkdown): string {
  const { tp, alumno, correccion } = entrada
  const lineas: string[] = []

  lineas.push(`## Corrección: ${tp.titulo}`)
  lineas.push(`**Alumno:** ${alumno.nombre} (Legajo: ${alumno.legajo})`)
  lineas.push('')
  lineas.push('### Evaluación por ítem')
  lineas.push('')

  for (const item of correccion.items) {
    if (item.itemRubrica.tipo === 'NUMERICO') {
      const puntaje =
        item.puntaje !== null && item.puntajeMaximo !== null
          ? `${item.puntaje}/${item.puntajeMaximo}`
          : 'Sin evaluar'
      lineas.push(`**${item.itemRubrica.titulo}:** ${puntaje}`)
    } else {
      const valor = item.puntaje !== null ? String(item.puntaje) : 'Sin evaluar'
      lineas.push(`**${item.itemRubrica.titulo}:** ${valor}`)
    }

    if (item.comentario) {
      lineas.push(`> ${item.comentario}`)
    }
    lineas.push('')
  }

  if (correccion.comentarioGeneral) {
    lineas.push('### Comentario general')
    lineas.push('')
    lineas.push(correccion.comentarioGeneral)
    lineas.push('')
  }

  if (correccion.notaFinal !== null) {
    lineas.push(`**Nota final: ${correccion.notaFinal}**`)
  }

  return lineas.join('\n')
}
