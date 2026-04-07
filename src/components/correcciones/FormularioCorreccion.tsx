'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { ItemRubricaForm } from './ItemRubricaForm'
import { TextoMarkdown } from './TextoMarkdown'
import { PanelCalibracion } from './PanelCalibracion'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { calcularNotaFinal } from '@/lib/calculos'

interface ItemRubricaDef {
  id: string
  titulo: string
  descripcion: string | null
  tipo: 'NUMERICO' | 'CUALITATIVO'
  puntajeMaximo: number | null
  opcionesCualitativas: string[]
  peso: number
}

interface CorreccionInput {
  id: string
  estado: string
  comentarioGeneral: string | null
  notaFinal: number | null
  comentarioRevisor: string | null
  items: Array<{
    itemRubricaId: string
    puntaje: number | null
    valorCualitativo: string | null
    comentario: string | null
  }>
}

interface Props {
  correccion: CorreccionInput
  tpId: string
  tp: {
    titulo: string
    tipoEvaluacion: 'NUMERICA' | 'CUALITATIVA' | 'MIXTA'
    notaMaxima: number | null
    rubrica: { items: ItemRubricaDef[] }
  }
  alumno: { nombre: string; legajo: string }
  urlMr: string
}

export function FormularioCorreccion({ correccion, tpId, tp, alumno, urlMr }: Props) {
  const router = useRouter()
  const esReadonly =
    correccion.estado === 'APROBADA' || correccion.estado === 'PENDIENTE_REVISION'

  const [comentarioGeneral, setComentarioGeneral] = useState(correccion.comentarioGeneral ?? '')
  const [valoresItems, setValoresItems] = useState(
    tp.rubrica.items.map((item) => {
      const existente = correccion.items.find((i) => i.itemRubricaId === item.id)
      return (
        existente ?? {
          itemRubricaId: item.id,
          puntaje: null,
          valorCualitativo: null,
          comentario: null,
        }
      )
    })
  )
  const [guardando, setGuardando] = useState(false)

  const notaCalculada = calcularNotaFinal({
    tipoEvaluacion: tp.tipoEvaluacion,
    notaMaxima: tp.notaMaxima,
    items: tp.rubrica.items.map((item, i) => ({
      tipo: item.tipo,
      peso: item.peso,
      puntaje: valoresItems[i]?.puntaje ?? null,
      puntajeMaximo: item.puntajeMaximo,
    })),
  })

  async function guardar(enviarARevision: boolean) {
    setGuardando(true)
    const res = await fetch(`/api/correcciones/${correccion.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        comentarioGeneral: comentarioGeneral || null,
        items: valoresItems.map((v, i) => ({
          ...v,
          tipo: tp.rubrica.items[i].tipo,
          peso: tp.rubrica.items[i].peso,
          puntajeMaximo: tp.rubrica.items[i].puntajeMaximo,
        })),
        enviarARevision,
      }),
    })
    setGuardando(false)
    if (res.ok) {
      router.refresh()
      if (enviarARevision) router.push('/mi-semana')
    }
  }

  async function reenviar() {
    setGuardando(true)
    await fetch(`/api/correcciones/${correccion.id}/reenviar`, { method: 'POST' })
    setGuardando(false)
    router.push('/mi-semana')
    router.refresh()
  }

  return (
    <div className="space-y-6 max-w-4xl">
      {/* Encabezado */}
      <div className="bg-white border rounded-lg p-4">
        <h2 className="font-semibold text-lg">{tp.titulo}</h2>
        <p className="text-slate-600 text-sm mt-1">
          {alumno.nombre} — Legajo {alumno.legajo}
        </p>
        <a
          href={urlMr}
          target="_blank"
          rel="noopener noreferrer"
          className="text-blue-600 hover:underline text-sm"
        >
          Abrir MR en GitLab ↗
        </a>
      </div>

      {/* Alerta de cambios requeridos */}
      {correccion.comentarioRevisor && correccion.estado === 'REQUIERE_CAMBIOS' && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <h3 className="font-medium text-red-800">El revisor solicitó cambios:</h3>
          <p className="text-red-700 mt-1">{correccion.comentarioRevisor}</p>
        </div>
      )}

      {/* Ítems de rúbrica con panel de calibración */}
      <div className="space-y-4">
        <h3 className="font-medium text-slate-900">Evaluación por ítem</h3>
        {tp.rubrica.items.map((item, i) => (
          <div key={item.id} className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            <div className="lg:col-span-2">
              <ItemRubricaForm
                item={item}
                valor={valoresItems[i]}
                onChange={(nuevoValor) => {
                  const nuevos = [...valoresItems]
                  nuevos[i] = nuevoValor
                  setValoresItems(nuevos)
                }}
                readonly={esReadonly}
              />
            </div>
            {item.tipo === 'NUMERICO' && (
              <div className="bg-slate-50 border rounded-lg p-3">
                <p className="text-xs font-medium text-slate-400 mb-2 uppercase tracking-wide">
                  Calibración
                </p>
                <PanelCalibracion
                  itemRubricaId={item.id}
                  tpId={tpId}
                  puntajeActual={valoresItems[i]?.puntaje ?? null}
                />
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Nota calculada */}
      {tp.tipoEvaluacion !== 'CUALITATIVA' && (
        <div className="bg-slate-50 border rounded-lg p-4">
          <p className="text-sm text-slate-600">Nota final calculada (solo lectura)</p>
          <p className="text-2xl font-bold text-slate-900">
            {notaCalculada !== null ? notaCalculada : '—'}
            {tp.notaMaxima && (
              <span className="text-slate-400 text-lg"> / {tp.notaMaxima}</span>
            )}
          </p>
        </div>
      )}

      {/* Comentario general */}
      <div>
        <Label>Comentario general</Label>
        <Textarea
          value={comentarioGeneral}
          onChange={(e) => setComentarioGeneral(e.target.value)}
          disabled={esReadonly}
          placeholder="Feedback narrativo general para el alumno..."
          rows={5}
          className="mt-1"
        />
      </div>

      {/* Texto Markdown (solo si está aprobada) */}
      {correccion.estado === 'APROBADA' && (
        <TextoMarkdown
          tp={tp}
          alumno={alumno}
          correccion={{
            comentarioGeneral: comentarioGeneral || null,
            notaFinal: notaCalculada,
            items: tp.rubrica.items.map((item, i) => ({
              itemRubrica: { titulo: item.titulo, tipo: item.tipo },
              puntaje: valoresItems[i]?.puntaje ?? null,
              puntajeMaximo: item.puntajeMaximo,
              comentario: valoresItems[i]?.comentario ?? null,
            })),
          }}
        />
      )}

      {/* Botones de acción */}
      {!esReadonly && correccion.estado !== 'REQUIERE_CAMBIOS' && (
        <div className="flex gap-3">
          <Button variant="outline" onClick={() => guardar(false)} disabled={guardando}>
            Guardar borrador
          </Button>
          <Button onClick={() => guardar(true)} disabled={guardando}>
            Enviar a revisión
          </Button>
        </div>
      )}

      {correccion.estado === 'REQUIERE_CAMBIOS' && (
        <div className="flex gap-3">
          <Button variant="outline" onClick={() => guardar(false)} disabled={guardando}>
            Guardar cambios
          </Button>
          <Button onClick={reenviar} disabled={guardando}>
            Reenviar a revisión
          </Button>
        </div>
      )}
    </div>
  )
}
