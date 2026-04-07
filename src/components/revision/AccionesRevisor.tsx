'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'

export function AccionesRevisor({ correccionId }: { correccionId: string }) {
  const router = useRouter()
  const [comentario, setComentario] = useState('')
  const [mostrarForm, setMostrarForm] = useState(false)
  const [procesando, setProcesando] = useState(false)

  async function aprobar() {
    setProcesando(true)
    await fetch(`/api/correcciones/${correccionId}/aprobar`, { method: 'POST' })
    setProcesando(false)
    router.push('/revision')
    router.refresh()
  }

  async function pedirCambios() {
    if (!comentario.trim()) return
    setProcesando(true)
    await fetch(`/api/correcciones/${correccionId}/cambios`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ comentario }),
    })
    setProcesando(false)
    router.push('/revision')
    router.refresh()
  }

  return (
    <div className="bg-white border rounded-lg p-6 space-y-4 max-w-4xl">
      <h3 className="font-medium text-slate-900">Acciones del revisor</h3>

      {!mostrarForm ? (
        <div className="flex gap-3">
          <Button onClick={aprobar} disabled={procesando}>
            Aprobar corrección
          </Button>
          <Button
            variant="outline"
            onClick={() => setMostrarForm(true)}
            disabled={procesando}
          >
            Requiere cambios
          </Button>
        </div>
      ) : (
        <div className="space-y-3">
          <div>
            <Label>Comentario para el docente</Label>
            <Textarea
              value={comentario}
              onChange={(e) => setComentario(e.target.value)}
              placeholder="Indicá qué cambios son necesarios..."
              rows={4}
              className="mt-1"
            />
          </div>
          <div className="flex gap-3">
            <Button
              onClick={pedirCambios}
              disabled={procesando || !comentario.trim()}
              variant="destructive"
            >
              Enviar solicitud de cambios
            </Button>
            <Button variant="ghost" onClick={() => setMostrarForm(false)}>
              Cancelar
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}
