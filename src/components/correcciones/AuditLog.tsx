interface Entrada {
  id: string
  accion: string
  detalle: string | null
  usuarioId: string | null
  creadoEn: Date | string
}

interface Props {
  entradas: Entrada[]
}

const ETIQUETAS: Record<string, string> = {
  creada: 'Corrección iniciada',
  guardado_borrador: 'Guardado como borrador',
  enviada_a_revision: 'Enviada a revisión',
  aprobada: 'Aprobada por el revisor',
  requiere_cambios: 'Revisor solicitó cambios',
  reenviada_a_revision: 'Reenviada a revisión',
}

export function AuditLog({ entradas }: Props) {
  if (entradas.length === 0) return null

  return (
    <div className="space-y-2">
      <h3 className="font-medium text-slate-700 text-sm">Historial de cambios</h3>
      <div className="space-y-1">
        {entradas.map((e) => (
          <div key={e.id} className="flex gap-3 text-xs text-slate-600">
            <span className="text-slate-400 shrink-0 tabular-nums">
              {new Date(e.creadoEn).toLocaleString('es-AR', {
                day: 'numeric',
                month: 'short',
                hour: '2-digit',
                minute: '2-digit',
              })}
            </span>
            <span>
              {ETIQUETAS[e.accion] ?? e.accion}
              {e.detalle && (
                <span className="text-slate-400 ml-1 italic">— {e.detalle}</span>
              )}
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}
