interface OtraCorreccion {
  id: string
  notaFinal: number | null
  asignacion: {
    docente: { nombre: string }
    entrega: { alumno: { nombre: string } }
  }
  items: Array<{
    itemRubrica: { titulo: string }
    puntaje: number | null
    valorCualitativo: string | null
  }>
}

interface Props {
  otrasCorrecciones: OtraCorreccion[]
}

export function PanelComparacion({ otrasCorrecciones }: Props) {
  if (otrasCorrecciones.length === 0) return null

  return (
    <div className="bg-slate-50 border rounded-lg p-4 space-y-3 max-w-4xl">
      <h3 className="font-medium text-slate-700">
        Otras correcciones del mismo TP esta semana
      </h3>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {otrasCorrecciones.map((otra) => (
          <div key={otra.id} className="bg-white border rounded p-3 text-sm space-y-2">
            <div className="flex justify-between">
              <span className="font-medium">{otra.asignacion.docente.nombre}</span>
              <span className="text-slate-500">Nota: {otra.notaFinal ?? '—'}</span>
            </div>
            <div className="space-y-1">
              {otra.items.map((item, i) => (
                <div key={i} className="flex justify-between text-xs text-slate-600">
                  <span className="truncate max-w-[140px]">{item.itemRubrica.titulo}</span>
                  <span>{item.puntaje ?? item.valorCualitativo ?? '—'}</span>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
