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
  tipo: 'NUMERICO' | 'CUALITATIVO'
  peso: number
  puntajeMaximo: number | null
  opcionesCualitativas: string[]
  orden: number
}

interface Props {
  rubricaId: string
}

const ITEM_VACIO = {
  titulo: '',
  tipo: 'NUMERICO' as 'NUMERICO' | 'CUALITATIVO',
  peso: '',
  puntajeMaximo: '',
  opcionesCualitativas: [] as string[],
  descripcion: '',
}

export function EditorRubrica({ rubricaId }: Props) {
  const [items, setItems] = useState<ItemRubrica[]>([])
  const [cargando, setCargando] = useState(true)
  const [guardando, setGuardando] = useState(false)
  const [error, setError] = useState('')
  const [form, setForm] = useState(ITEM_VACIO)
  const [opcionInput, setOpcionInput] = useState('')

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
            peso: Number(item.peso),
            puntajeMaximo: item.puntajeMaximo ? Number(item.puntajeMaximo) : null,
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
      tipo: form.tipo,
      peso: Number(form.peso) || 0,
      puntajeMaximo: form.tipo === 'NUMERICO' && form.puntajeMaximo ? Number(form.puntajeMaximo) : null,
      opcionesCualitativas: form.tipo === 'CUALITATIVO' ? form.opcionesCualitativas : [],
      orden: items.length,
    }
    setItems((prev) => [...prev, nuevoItem])
    setForm(ITEM_VACIO)
    setOpcionInput('')
  }

  function agregarOpcion(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Enter') {
      e.preventDefault()
      const val = opcionInput.trim()
      if (val && !form.opcionesCualitativas.includes(val)) {
        setForm((f) => ({ ...f, opcionesCualitativas: [...f.opcionesCualitativas, val] }))
      }
      setOpcionInput('')
    }
  }

  function quitarOpcion(opcion: string) {
    setForm((f) => ({
      ...f,
      opcionesCualitativas: f.opcionesCualitativas.filter((o) => o !== opcion),
    }))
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
            tipo: item.tipo,
            peso: item.peso,
            puntajeMaximo: item.puntajeMaximo,
            opcionesCualitativas: item.opcionesCualitativas,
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

      {/* Lista de ítems existentes */}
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
                  {item.tipo} · peso {item.peso}
                  {item.tipo === 'NUMERICO' && item.puntajeMaximo != null
                    ? ` · máx ${item.puntajeMaximo}`
                    : ''}
                  {item.tipo === 'CUALITATIVO' && item.opcionesCualitativas.length > 0
                    ? ` · ${item.opcionesCualitativas.join(', ')}`
                    : ''}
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

      {/* Formulario de nuevo ítem */}
      <div className="border border-dashed border-slate-300 rounded-md p-4 space-y-3 bg-white">
        <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Nuevo ítem</p>

        <div>
          <Label className="text-xs">Título</Label>
          <Input
            value={form.titulo}
            onChange={(e) => setForm((f) => ({ ...f, titulo: e.target.value }))}
            placeholder="Ej: Manejo de errores"
            className="mt-1"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <Label className="text-xs">Tipo</Label>
            <select
              className="w-full border rounded px-3 py-2 text-sm mt-1"
              value={form.tipo}
              onChange={(e) =>
                setForm((f) => ({ ...f, tipo: e.target.value as 'NUMERICO' | 'CUALITATIVO' }))
              }
            >
              <option value="NUMERICO">Numérico</option>
              <option value="CUALITATIVO">Cualitativo</option>
            </select>
          </div>
          <div>
            <Label className="text-xs">Peso (ej: 0.4)</Label>
            <Input
              type="number"
              step="0.01"
              min="0"
              value={form.peso}
              onChange={(e) => setForm((f) => ({ ...f, peso: e.target.value }))}
              placeholder="0.0"
              className="mt-1"
            />
          </div>
        </div>

        {form.tipo === 'NUMERICO' && (
          <div>
            <Label className="text-xs">Puntaje máximo</Label>
            <Input
              type="number"
              min="0"
              value={form.puntajeMaximo}
              onChange={(e) => setForm((f) => ({ ...f, puntajeMaximo: e.target.value }))}
              placeholder="Ej: 10"
              className="mt-1"
            />
          </div>
        )}

        {form.tipo === 'CUALITATIVO' && (
          <div>
            <Label className="text-xs">Opciones (Enter para agregar)</Label>
            <Input
              value={opcionInput}
              onChange={(e) => setOpcionInput(e.target.value)}
              onKeyDown={agregarOpcion}
              placeholder="Ej: Aprobado"
              className="mt-1"
            />
            {form.opcionesCualitativas.length > 0 && (
              <div className="flex flex-wrap gap-1 mt-2">
                {form.opcionesCualitativas.map((op) => (
                  <span
                    key={op}
                    className="inline-flex items-center gap-1 bg-slate-100 text-slate-700 text-xs px-2 py-0.5 rounded-full"
                  >
                    {op}
                    <button
                      type="button"
                      onClick={() => quitarOpcion(op)}
                      className="text-slate-400 hover:text-slate-700"
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>
        )}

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

      {/* Botón guardar */}
      <div className="flex justify-end pt-2">
        <Button onClick={guardar} disabled={guardando}>
          {guardando ? 'Guardando...' : 'Guardar rúbrica'}
        </Button>
      </div>
    </div>
  )
}
