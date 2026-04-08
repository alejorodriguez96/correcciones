'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'

interface ItemRubrica {
  id: string
  titulo: string
  descripcion: string | null
  valor: number
  orden: number
}

interface Props {
  rubricaId: string
}

const ITEM_VACIO = {
  titulo: '',
  valor: '',
  descripcion: '',
}

export function EditorRubrica({ rubricaId }: Props) {
  const [items, setItems] = useState<ItemRubrica[]>([])
  const [cargando, setCargando] = useState(true)
  const [guardando, setGuardando] = useState(false)
  const [error, setError] = useState('')
  const [form, setForm] = useState(ITEM_VACIO)

  useEffect(() => {
    setCargando(true)
    setError('')
    fetch(`/api/rubricas/${rubricaId}`)
      .then((r) => {
        if (!r.ok) throw new Error('Error al cargar')
        return r.json()
      })
      .then((data) => {
        setItems(
          data.items.map((item: ItemRubrica) => ({
            ...item,
            valor: Number(item.valor),
          }))
        )
      })
      .catch(() => setError('No se pudo cargar la rúbrica'))
      .finally(() => setCargando(false))
  }, [rubricaId])

  async function eliminarItem(itemId: string) {
    if (itemId.startsWith('nuevo-')) {
      setItems((prev) => prev.filter((i) => i.id !== itemId))
      return
    }
    let snapshot: ItemRubrica[] = []
    setItems((prev) => {
      snapshot = prev
      return prev.filter((i) => i.id !== itemId)
    })
    setError('')
    const res = await fetch(`/api/rubricas/${rubricaId}/items/${itemId}`, {
      method: 'DELETE',
    })
    if (!res.ok) {
      setItems(snapshot)
      setError('No se pudo eliminar el ítem')
    }
  }

  function agregarItem() {
    if (!form.titulo.trim()) return
    const nuevoItem: ItemRubrica = {
      id: `nuevo-${Date.now()}`,
      titulo: form.titulo.trim(),
      descripcion: form.descripcion.trim() || null,
      valor: Number(form.valor) || 0,
      orden: items.length,
    }
    setItems((prev) => [...prev, nuevoItem])
    setForm(ITEM_VACIO)
  }

  async function guardar() {
    setGuardando(true)
    setError('')
    try {
      const res = await fetch(`/api/rubricas/${rubricaId}/items`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items: items.map((item, i) => ({
            titulo: item.titulo,
            descripcion: item.descripcion,
            valor: item.valor,
            orden: i,
          })),
        }),
      })
      if (!res.ok) {
        setError('No se pudo guardar la rúbrica')
        return false
      }
      return true
    } catch {
      setError('No se pudo guardar la rúbrica')
      return false
    } finally {
      setGuardando(false)
    }
  }

  if (cargando) {
    return <p className="text-sm text-slate-500 py-4">Cargando rúbrica...</p>
  }

  return (
    <div className="space-y-4">
      {error && <p className="text-sm text-red-600">{error}</p>}

      {items.length === 0 ? (
        <p className="text-sm text-slate-500">Sin ítems todavía.</p>
      ) : (
        <div className="space-y-2">
          {items.map((item) => (
            <div
              key={item.id}
              className="flex items-start justify-between border border-slate-200 rounded-md p-3 bg-slate-50"
            >
              <div className="space-y-0.5">
                <p className="text-sm font-medium text-slate-800">{item.titulo}</p>
                <p className="text-xs text-slate-500">
                  valor {item.valor > 0 ? `+${item.valor}` : item.valor}
                </p>
                {item.descripcion && (
                  <p className="text-xs text-slate-400">{item.descripcion}</p>
                )}
              </div>
              <Button
                variant="ghost"
                size="sm"
                className="text-red-500 hover:text-red-700 hover:bg-red-50 ml-2 shrink-0"
                onClick={() => eliminarItem(item.id)}
              >
                Eliminar
              </Button>
            </div>
          ))}
        </div>
      )}

      <div className="border border-dashed border-slate-300 rounded-md p-4 space-y-3 bg-white">
        <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Nuevo ítem</p>

        <div>
          <Label className="text-xs">Título</Label>
          <Input
            value={form.titulo}
            onChange={(e) => setForm((f) => ({ ...f, titulo: e.target.value }))}
            placeholder="Ej: Todas las pruebas pasaron"
            className="mt-1"
          />
        </div>

        <div>
          <Label className="text-xs">Valor de referencia (puede ser negativo)</Label>
          <Input
            type="number"
            step={1}
            value={form.valor}
            onChange={(e) => setForm((f) => ({ ...f, valor: e.target.value }))}
            placeholder="Ej: 10, -2, 0"
            className="mt-1 w-32"
          />
        </div>

        <div>
          <Label className="text-xs">Descripción (opcional)</Label>
          <Textarea
            value={form.descripcion}
            onChange={(e) => setForm((f) => ({ ...f, descripcion: e.target.value }))}
            rows={2}
            className="mt-1"
          />
        </div>

        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={agregarItem}
          disabled={!form.titulo.trim()}
        >
          + Agregar ítem
        </Button>
      </div>

      <div className="flex justify-end pt-2">
        <Button onClick={guardar} disabled={guardando}>
          {guardando ? 'Guardando...' : 'Guardar rúbrica'}
        </Button>
      </div>
    </div>
  )
}
