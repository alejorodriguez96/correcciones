'use client'

import { useEffect, useState } from 'react'
import { estaFueraDeUmbral } from '@/lib/calibracion'

interface EntradaHistorial {
  puntaje: number | null
  comentario: string | null
  docente: string
  alumno: string
  aprobadaEn: string | null
}

interface DatosCalibracion {
  historial: EntradaHistorial[]
  promedio: number | null
  cantidadMuestras: number
}

interface Props {
  itemRubricaId: string
  tpId: string
  puntajeActual: number | null
}

const UMBRAL_DEFAULT = 2

export function PanelCalibracion({ itemRubricaId, tpId, puntajeActual }: Props) {
  const [datos, setDatos] = useState<DatosCalibracion | null>(null)
  const [cargando, setCargando] = useState(true)
  const [umbral, setUmbral] = useState(UMBRAL_DEFAULT)

  useEffect(() => {
    setCargando(true)
    Promise.all([
      fetch(`/api/calibracion?itemRubricaId=${itemRubricaId}&tpId=${tpId}`).then((r) =>
        r.json()
      ),
      fetch('/api/configuracion').then((r) => r.json()),
    ])
      .then(([datosResp, config]) => {
        setDatos(datosResp)
        if (config.umbralDesvioCalibacion !== undefined) {
          setUmbral(config.umbralDesvioCalibacion)
        }
      })
      .finally(() => setCargando(false))
  }, [itemRubricaId, tpId])

  if (cargando) return <p className="text-sm text-slate-400">Cargando...</p>
  if (!datos || datos.cantidadMuestras === 0) {
    return <p className="text-sm text-slate-400">Sin historial para este ítem.</p>
  }

  const alertaDesvio =
    puntajeActual !== null &&
    estaFueraDeUmbral(puntajeActual, datos.promedio, umbral)

  return (
    <div className="text-sm space-y-2">
      <div className="flex items-center justify-between">
        <span className="text-slate-600">Promedio histórico:</span>
        <span className="font-medium">{datos.promedio}</span>
      </div>

      {alertaDesvio && (
        <div className="bg-yellow-50 border border-yellow-200 rounded p-2 text-yellow-800 text-xs">
          ⚠ Tu puntaje ({puntajeActual}) se desvía más de {umbral} pts del promedio ({datos.promedio}).
          Solo informativo.
        </div>
      )}

      <div className="space-y-1">
        <p className="text-slate-400 text-xs uppercase tracking-wide">Últimas correcciones</p>
        {datos.historial.map((h, i) => (
          <div key={i} className="bg-white rounded border p-2 text-xs">
            <div className="flex justify-between">
              <span className="font-medium">{h.puntaje} pts</span>
              <span className="text-slate-400">{h.docente}</span>
            </div>
            {h.comentario && (
              <p className="text-slate-500 mt-1 italic truncate">"{h.comentario}"</p>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}
