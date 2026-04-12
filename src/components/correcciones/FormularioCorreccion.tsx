'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { ItemRubricaForm } from './ItemRubricaForm'
import { TextoMarkdown } from './TextoMarkdown'
import { PanelCalibracion } from './PanelCalibracion'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { calcularNotaCalculada } from '@/lib/calculos'

interface ItemRubricaDef {
  id: string
  titulo: string
  descripcion: string | null
  valor: number
}

interface CorreccionInput {
  id: string
  estado: string
  comentarioGeneral: string | null
  notaSugerida: number | null
  comentarioRevisor: string | null
  items: Array<{
    itemRubricaId: string
    puntaje: number | null
    comentario: string | null
  }>
}

interface Props {
  correccion: CorreccionInput
  tpId: string
  tp: {
    titulo: string
    notaMaxima: number | null
    rubrica: { items: ItemRubricaDef[] }
  }
  alumno: { nombre: string; legajo: string | null }
  urlMr: string
}

export function FormularioCorreccion({ correccion, tpId, tp, alumno, urlMr }: Props) {
  const router = useRouter()
  const esReadonly =
    correccion.estado === 'APROBADA' || correccion.estado === 'PENDIENTE_REVISION'

  const [comentarioGeneral, setComentarioGeneral] = useState(correccion.comentarioGeneral ?? '')
  const [notaSugerida, setNotaSugerida] = useState<number | null>(correccion.notaSugerida)
  const [valoresItems, setValoresItems] = useState(
    tp.rubrica.items.map((item) => {
      const existente = correccion.items.find((i) => i.itemRubricaId === item.id)
      return (
        existente ?? {
          itemRubricaId: item.id,
          puntaje: null,
          comentario: null,
        }
      )
    })
  )
  const [guardando, setGuardando] = useState(false)

  const notaCalculada = calcularNotaCalculada(valoresItems.map((v) => v.puntaje ?? null))

  async function guardar(enviarARevision: boolean) {
    setGuardando(true)
    const res = await fetch(`/api/correcciones/${correccion.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        comentarioGeneral: comentarioGeneral || null,
        notaSugerida,
        items: valoresItems.map((v) => ({
          itemRubricaId: v.itemRubricaId,
          puntaje: v.puntaje,
          comentario: v.comentario,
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
          {alumno.nombre} — Legajo {alumno.legajo ?? '—'}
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
          </div>
        ))}
      </div>

      {/* Notas */}
      <div className="bg-slate-50 border rounded-lg p-4 space-y-4">
        <div>
          <p className="text-sm text-slate-600">Nota calculada (automática)</p>
          <p className="text-2xl font-bold text-slate-900">
            {notaCalculada !== null ? notaCalculada : '—'}
            {tp.notaMaxima && (
              <span className="text-slate-400 text-lg"> / {tp.notaMaxima}</span>
            )}
          </p>
          <p className="text-xs text-slate-400 mt-0.5">Mínimo 0 aunque los ítems sumen negativo</p>
        </div>
        <div>
          <Label>Nota sugerida</Label>
          <p className="text-xs text-slate-400 mb-1">La nota sugerida es la que importa</p>
          <Input
            type="number"
            min={0}
            max={tp.notaMaxima ?? 10}
            step={0.5}
            value={notaSugerida ?? ''}
            onChange={(e) =>
              setNotaSugerida(e.target.value !== '' ? Number(e.target.value) : null)
            }
            disabled={esReadonly}
            className="w-32"
          />
        </div>
      </div>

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
            notaSugerida,
            notaCalculada,
            items: tp.rubrica.items.map((item, i) => ({
              titulo: item.titulo,
              puntaje: valoresItems[i]?.puntaje ?? null,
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
