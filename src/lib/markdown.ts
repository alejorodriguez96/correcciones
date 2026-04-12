type ItemMarkdown = {
  titulo: string
  puntaje: number | null
  comentario: string | null
}

type EntradaMarkdown = {
  tp: { titulo: string }
  alumno: { nombre: string; legajo: string | null }
  correccion: {
    comentarioGeneral: string | null
    notaSugerida: number | null
    notaCalculada: number | null
    items: ItemMarkdown[]
  }
}

export function generarTextoMarkdown(entrada: EntradaMarkdown): string {
  const { tp, alumno, correccion } = entrada
  const lineas: string[] = []

  lineas.push(`## Corrección: ${tp.titulo}`)
  lineas.push(`**Alumno:** ${alumno.nombre} (Legajo: ${alumno.legajo ?? '—'})`)
  lineas.push('')
  lineas.push('### Evaluación por ítem')
  lineas.push('')

  for (const item of correccion.items) {
    const puntaje = item.puntaje !== null ? String(item.puntaje) : 'Sin evaluar'
    lineas.push(`**${item.titulo}:** ${puntaje}`)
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

  const nota = correccion.notaSugerida ?? correccion.notaCalculada
  if (nota !== null) {
    lineas.push(`**Nota final: ${nota}**`)
  }

  return lineas.join('\n')
}
