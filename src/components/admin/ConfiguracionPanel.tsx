'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

interface Props {
  umbralDesvio: number
}

export function ConfiguracionPanel({ umbralDesvio: inicial }: Props) {
  const [umbral, setUmbral] = useState(String(inicial))
  const [guardando, setGuardando] = useState(false)
  const [mensaje, setMensaje] = useState('')

  async function guardar(e: React.FormEvent) {
    e.preventDefault()
    setGuardando(true)
    setMensaje('')
    const res = await fetch('/api/configuracion', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ umbral_desvio_calibracion: Number(umbral) }),
    })
    setGuardando(false)
    setMensaje(res.ok ? 'Configuración guardada' : 'Error al guardar')
  }

  return (
    <div className="bg-white border rounded-lg p-6 max-w-md space-y-4">
      <form onSubmit={guardar} className="space-y-4">
        <div>
          <Label>Umbral de desvío de calibración</Label>
          <p className="text-xs text-slate-500 mt-1 mb-2">
            Diferencia de puntos que activa la alerta de calibración (ej: 1.5)
          </p>
          <Input
            type="number"
            step="0.1"
            min="0"
            value={umbral}
            onChange={(e) => setUmbral(e.target.value)}
            required
          />
        </div>
        <Button type="submit" disabled={guardando}>
          {guardando ? 'Guardando...' : 'Guardar'}
        </Button>
        {mensaje && (
          <p className={`text-sm ${mensaje.includes('Error') ? 'text-red-600' : 'text-green-700'}`}>
            {mensaje}
          </p>
        )}
      </form>
    </div>
  )
}
