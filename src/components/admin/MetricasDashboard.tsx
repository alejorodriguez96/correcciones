'use client'

import { useEffect, useState } from 'react'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Label } from '@/components/ui/label'

interface Metricas {
  totalEntregas: number
  totalAprobadas: number
  pendientesRevision: number
  requierenCambios: number
  tasaAprobacion: number
  notaPromedio: number | null
  tiempoPromedioHoras: number | null
  distribucionNotas: Record<string, number>
}

interface Props {
  tps: Array<{ id: string; titulo: string }>
  semanas: Date[]
}

export function MetricasDashboard({ tps, semanas }: Props) {
  const [tpId, setTpId] = useState('')
  const [semana, setSemana] = useState('')
  const [metricas, setMetricas] = useState<Metricas | null>(null)
  const [cargando, setCargando] = useState(true)

  useEffect(() => {
    setCargando(true)
    const params = new URLSearchParams()
    if (tpId) params.set('tpId', tpId)
    if (semana) params.set('semana', semana)
    fetch(`/api/metricas?${params.toString()}`)
      .then((r) => r.json())
      .then(setMetricas)
      .finally(() => setCargando(false))
  }, [tpId, semana])

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-4">
        <div>
          <Label className="text-xs">TP</Label>
          <Select value={tpId || 'todos'} onValueChange={(v) => setTpId(v === 'todos' ? '' : v)}>
            <SelectTrigger className="mt-1 w-48">
              <SelectValue placeholder="Todos los TPs" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="todos">Todos los TPs</SelectItem>
              {tps.map((t) => (
                <SelectItem key={t.id} value={t.id}>
                  {t.titulo}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div>
          <Label className="text-xs">Semana</Label>
          <Select
            value={semana || 'todos'}
            onValueChange={(v) => setSemana(v === 'todos' ? '' : v)}
          >
            <SelectTrigger className="mt-1 w-48">
              <SelectValue placeholder="Todas las semanas" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="todos">Todas las semanas</SelectItem>
              {semanas.map((s, i) => {
                const val = new Date(s).toISOString().split('T')[0]
                return (
                  <SelectItem key={i} value={val}>
                    {new Date(s).toLocaleDateString('es-AR')}
                  </SelectItem>
                )
              })}
            </SelectContent>
          </Select>
        </div>
        <div className="flex items-end">
          <a
            href={`/api/exportar/notas${tpId || semana ? `?${new URLSearchParams({ ...(tpId ? { tpId } : {}), ...(semana ? { semana } : {}) }).toString()}` : ''}`}
            className="inline-flex items-center px-3 py-2 text-sm border rounded hover:bg-slate-50 h-10"
            download
          >
            Exportar CSV
          </a>
        </div>
      </div>

      {cargando ? (
        <p className="text-slate-500 text-sm">Cargando métricas...</p>
      ) : metricas ? (
        <>
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            {[
              { label: 'Total entregas', valor: metricas.totalEntregas },
              { label: 'Aprobadas', valor: metricas.totalAprobadas },
              { label: 'Tasa de aprobación', valor: `${metricas.tasaAprobacion}%` },
              {
                label: 'Nota promedio',
                valor: metricas.notaPromedio ?? '—',
              },
            ].map((m) => (
              <div key={m.label} className="bg-white border rounded-lg p-3">
                <p className="text-xs text-slate-500">{m.label}</p>
                <p className="text-xl font-bold">{m.valor}</p>
              </div>
            ))}
          </div>

          <div className="bg-white border rounded-lg p-4">
            <h3 className="font-medium text-sm mb-3">Distribución de notas</h3>
            <div className="space-y-1">
              {Object.entries(metricas.distribucionNotas).map(([rango, cantidad]) => (
                <div key={rango} className="flex justify-between text-sm">
                  <span className="text-slate-600">{rango}</span>
                  <span className="font-medium">{cantidad}</span>
                </div>
              ))}
            </div>
          </div>

          {metricas.tiempoPromedioHoras !== null && (
            <div className="bg-white border rounded-lg p-3">
              <p className="text-xs text-slate-500">Tiempo promedio de corrección</p>
              <p className="text-lg font-bold">{metricas.tiempoPromedioHoras}h</p>
            </div>
          )}
        </>
      ) : null}
    </div>
  )
}
