# Editor de Rúbricas Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Agregar un editor de ítems de rúbrica embebido en la página `/admin/tps`, accesible con un botón "Editar rúbrica" por fila, que abre un modal con lista de ítems + formulario de alta.

**Architecture:** Dos nuevas rutas de API (`GET /api/rubricas/[id]` y `DELETE /api/rubricas/[id]/items/[itemId]`), un nuevo componente cliente `EditorRubrica.tsx`, y cambios menores en `GestionTPs.tsx` y `page.tsx` para integrar el modal. El guardado usa el endpoint `PUT /api/rubricas/[id]/items` ya existente.

**Tech Stack:** Next.js 14 App Router, Prisma, TypeScript, Tailwind CSS, shadcn/ui (Dialog, Button, Input, Label, Textarea), Vitest para pruebas de utilidades.

---

## Mapa de archivos

| Acción | Archivo | Responsabilidad |
|---|---|---|
| Crear | `src/app/api/rubricas/[id]/route.ts` | GET: leer rúbrica con ítems |
| Crear | `src/app/api/rubricas/[id]/items/[itemId]/route.ts` | DELETE: eliminar un ítem |
| Crear | `src/components/admin/EditorRubrica.tsx` | Componente cliente del editor |
| Modificar | `src/app/(dashboard)/admin/tps/page.tsx` | Incluir `rubrica.id` en la query |
| Modificar | `src/components/admin/GestionTPs.tsx` | Botón + Dialog con EditorRubrica |

---

## Task 1: GET /api/rubricas/[id]

**Files:**
- Create: `src/app/api/rubricas/[id]/route.ts`

- [ ] **Paso 1.1: Crear la ruta**

Crear `src/app/api/rubricas/[id]/route.ts`:

```typescript
import { NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function GET(
  _request: Request,
  { params }: { params: { id: string } }
) {
  const session = await auth()
  if (!session || session.user.rol !== 'ADMIN') {
    return NextResponse.json({ error: 'No autorizado' }, { status: 403 })
  }

  const rubrica = await prisma.rubrica.findUnique({
    where: { id: params.id },
    include: { items: { orderBy: { orden: 'asc' } } },
  })

  if (!rubrica) {
    return NextResponse.json({ error: 'No encontrada' }, { status: 404 })
  }

  return NextResponse.json(rubrica)
}
```

- [ ] **Paso 1.2: Verificar build**

```bash
npm run build
```

Esperado: sin errores de TypeScript ni de Next.js.

- [ ] **Paso 1.3: Commit**

```bash
git add src/app/api/rubricas/[id]/route.ts
git commit -m "feat: GET /api/rubricas/[id] — leer rúbrica con ítems"
```

---

## Task 2: DELETE /api/rubricas/[id]/items/[itemId]

**Files:**
- Create: `src/app/api/rubricas/[id]/items/[itemId]/route.ts`

- [ ] **Paso 2.1: Crear la ruta**

Crear `src/app/api/rubricas/[id]/items/[itemId]/route.ts`:

```typescript
import { NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function DELETE(
  _request: Request,
  { params }: { params: { id: string; itemId: string } }
) {
  const session = await auth()
  if (!session || session.user.rol !== 'ADMIN') {
    return NextResponse.json({ error: 'No autorizado' }, { status: 403 })
  }

  const item = await prisma.itemRubrica.findUnique({
    where: { id: params.itemId },
  })

  if (!item || item.rubricaId !== params.id) {
    return NextResponse.json({ error: 'No encontrado' }, { status: 404 })
  }

  await prisma.itemRubrica.delete({ where: { id: params.itemId } })

  return new NextResponse(null, { status: 204 })
}
```

- [ ] **Paso 2.2: Verificar build**

```bash
npm run build
```

Esperado: sin errores.

- [ ] **Paso 2.3: Commit**

```bash
git add src/app/api/rubricas/[id]/items/[itemId]/route.ts
git commit -m "feat: DELETE /api/rubricas/[id]/items/[itemId] — eliminar ítem"
```

---

## Task 3: Componente EditorRubrica

**Files:**
- Create: `src/components/admin/EditorRubrica.tsx`

- [ ] **Paso 3.1: Crear el componente**

Crear `src/components/admin/EditorRubrica.tsx`:

```typescript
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
    const prevItems = items
    setItems((prev) => prev.filter((i) => i.id !== itemId))
    const res = await fetch(`/api/rubricas/${rubricaId}/items/${itemId}`, {
      method: 'DELETE',
    })
    if (!res.ok) {
      setItems(prevItems)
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
    }
    setGuardando(false)
    return res.ok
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
```

- [ ] **Paso 3.2: Verificar build**

```bash
npm run build
```

Esperado: sin errores de TypeScript.

- [ ] **Paso 3.3: Commit**

```bash
git add src/components/admin/EditorRubrica.tsx
git commit -m "feat: componente EditorRubrica — lista + formulario de ítems"
```

---

## Task 4: Actualizar page.tsx para incluir rubrica.id

**Files:**
- Modify: `src/app/(dashboard)/admin/tps/page.tsx`

- [ ] **Paso 4.1: Agregar rubrica.id a la query**

En `src/app/(dashboard)/admin/tps/page.tsx`, reemplazar la query de Prisma:

```typescript
// ANTES
const tps = await prisma.tP.findMany({
  select: {
    id: true,
    titulo: true,
    descripcion: true,
    semana: true,
    tipoEvaluacion: true,
    notaMaxima: true,
    activo: true,
  },
  orderBy: { semana: 'desc' },
})
```

```typescript
// DESPUÉS
const tps = await prisma.tP.findMany({
  select: {
    id: true,
    titulo: true,
    descripcion: true,
    semana: true,
    tipoEvaluacion: true,
    notaMaxima: true,
    activo: true,
    rubrica: { select: { id: true } },
  },
  orderBy: { semana: 'desc' },
})
```

Y actualizar el `return` para pasar `rubricaId` al componente:

```typescript
// ANTES
return (
  <div>
    <h1 className="text-2xl font-bold text-slate-900 mb-6">Gestión de TPs</h1>
    <GestionTPs
      tps={tps.map((t) => ({
        ...t,
        notaMaxima: t.notaMaxima ? Number(t.notaMaxima) : null,
      }))}
    />
  </div>
)
```

```typescript
// DESPUÉS
return (
  <div>
    <h1 className="text-2xl font-bold text-slate-900 mb-6">Gestión de TPs</h1>
    <GestionTPs
      tps={tps.map((t) => ({
        ...t,
        notaMaxima: t.notaMaxima ? Number(t.notaMaxima) : null,
        rubricaId: t.rubrica?.id ?? null,
      }))}
    />
  </div>
)
```

- [ ] **Paso 4.2: Verificar build**

```bash
npm run build
```

Esperado: error de TypeScript porque `GestionTPs` todavía no acepta `rubricaId`. Eso es correcto y se resuelve en Task 5.

- [ ] **Paso 4.3: Commit (luego de Task 5)**

Este commit se hace junto con Task 5.

---

## Task 5: Actualizar GestionTPs con botón y modal

**Files:**
- Modify: `src/components/admin/GestionTPs.tsx`

- [ ] **Paso 5.1: Actualizar la interfaz TP y agregar botón + modal**

Reemplazar el contenido completo de `src/components/admin/GestionTPs.tsx`:

```typescript
'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Badge } from '@/components/ui/badge'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { EditorRubrica } from '@/components/admin/EditorRubrica'

interface TP {
  id: string
  titulo: string
  descripcion: string | null
  semana: Date | string
  tipoEvaluacion: 'NUMERICA' | 'CUALITATIVA' | 'MIXTA'
  notaMaxima: number | null
  activo: boolean
  rubricaId: string | null
}

interface Props {
  tps: TP[]
}

export function GestionTPs({ tps: inicial }: Props) {
  const [tps, setTps] = useState(inicial)
  const [abrirNuevo, setAbrirNuevo] = useState(false)
  const [rubricaAbierta, setRubricaAbierta] = useState<string | null>(null)
  const [tituloRubrica, setTituloRubrica] = useState('')
  const [titulo, setTitulo] = useState('')
  const [descripcion, setDescripcion] = useState('')
  const [semana, setSemana] = useState('')
  const [tipoEvaluacion, setTipoEvaluacion] = useState<'NUMERICA' | 'CUALITATIVA' | 'MIXTA'>('NUMERICA')
  const [notaMaxima, setNotaMaxima] = useState('10')
  const [guardando, setGuardando] = useState(false)
  const [error, setError] = useState('')

  async function crearTP(e: React.FormEvent) {
    e.preventDefault()
    setGuardando(true)
    setError('')
    const body: Record<string, unknown> = { titulo, descripcion, semana, tipoEvaluacion }
    if (tipoEvaluacion !== 'CUALITATIVA') body.notaMaxima = Number(notaMaxima)
    const res = await fetch('/api/tps', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    })
    if (!res.ok) {
      const data = await res.json().catch(() => ({}))
      setError(data.error ?? 'Error al crear TP')
      setGuardando(false)
      return
    }
    const nuevo = await res.json()
    setTps((prev) => [
      {
        ...nuevo,
        notaMaxima: nuevo.notaMaxima ? Number(nuevo.notaMaxima) : null,
        rubricaId: nuevo.rubrica?.id ?? null,
      },
      ...prev,
    ])
    setTitulo('')
    setDescripcion('')
    setSemana('')
    setTipoEvaluacion('NUMERICA')
    setNotaMaxima('10')
    setAbrirNuevo(false)
    setGuardando(false)
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <p className="text-sm text-slate-500">{tps.length} TPs</p>
        <Button size="sm" onClick={() => setAbrirNuevo(true)}>
          Nuevo TP
        </Button>
      </div>

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Título</TableHead>
            <TableHead>Semana</TableHead>
            <TableHead>Tipo</TableHead>
            <TableHead>Nota máx.</TableHead>
            <TableHead>Rúbrica</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {tps.map((t) => (
            <TableRow key={t.id}>
              <TableCell className="font-medium">{t.titulo}</TableCell>
              <TableCell className="text-sm">
                {new Date(t.semana).toLocaleDateString('es-AR')}
              </TableCell>
              <TableCell>
                <Badge variant="secondary">{t.tipoEvaluacion}</Badge>
              </TableCell>
              <TableCell className="text-sm">{t.notaMaxima ?? '—'}</TableCell>
              <TableCell>
                {t.rubricaId ? (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setRubricaAbierta(t.rubricaId)
                      setTituloRubrica(t.titulo)
                    }}
                  >
                    Editar rúbrica
                  </Button>
                ) : (
                  <span className="text-xs text-slate-400">Sin rúbrica</span>
                )}
              </TableCell>
            </TableRow>
          ))}
          {tps.length === 0 && (
            <TableRow>
              <TableCell colSpan={5} className="text-center text-slate-500 py-8">
                No hay TPs registrados.
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>

      {/* Modal: nuevo TP */}
      <Dialog open={abrirNuevo} onOpenChange={setAbrirNuevo}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Nuevo TP</DialogTitle>
          </DialogHeader>
          <form onSubmit={crearTP} className="space-y-4">
            <div>
              <Label>Título</Label>
              <Input value={titulo} onChange={(e) => setTitulo(e.target.value)} required />
            </div>
            <div>
              <Label>Descripción (opcional)</Label>
              <Textarea value={descripcion} onChange={(e) => setDescripcion(e.target.value)} rows={3} />
            </div>
            <div>
              <Label>Semana (lunes)</Label>
              <Input
                type="date"
                value={semana}
                onChange={(e) => setSemana(e.target.value)}
                required
              />
            </div>
            <div>
              <Label>Tipo de evaluación</Label>
              <select
                className="w-full border rounded px-3 py-2 text-sm mt-1"
                value={tipoEvaluacion}
                onChange={(e) => setTipoEvaluacion(e.target.value as typeof tipoEvaluacion)}
              >
                <option value="NUMERICA">Numérica</option>
                <option value="CUALITATIVA">Cualitativa</option>
                <option value="MIXTA">Mixta</option>
              </select>
            </div>
            {tipoEvaluacion !== 'CUALITATIVA' && (
              <div>
                <Label>Nota máxima</Label>
                <Input
                  type="number"
                  min={1}
                  value={notaMaxima}
                  onChange={(e) => setNotaMaxima(e.target.value)}
                  required
                />
              </div>
            )}
            {error && <p className="text-sm text-red-600">{error}</p>}
            <div className="flex gap-2 justify-end">
              <Button type="button" variant="ghost" onClick={() => setAbrirNuevo(false)}>
                Cancelar
              </Button>
              <Button type="submit" disabled={guardando}>
                {guardando ? 'Guardando...' : 'Crear'}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Modal: editor de rúbrica */}
      <Dialog
        open={rubricaAbierta !== null}
        onOpenChange={(open) => { if (!open) setRubricaAbierta(null) }}
      >
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Rúbrica — {tituloRubrica}</DialogTitle>
          </DialogHeader>
          {rubricaAbierta && <EditorRubrica rubricaId={rubricaAbierta} />}
        </DialogContent>
      </Dialog>
    </div>
  )
}
```

- [ ] **Paso 5.2: Verificar build completo**

```bash
npm run build
```

Esperado: build exitoso sin errores de TypeScript.

- [ ] **Paso 5.3: Verificar tests existentes**

```bash
npm run test:run
```

Esperado: todos los tests existentes pasan (los tests de `calculos`, `permisos`, `markdown`, `calibracion` no se ven afectados por estos cambios).

- [ ] **Paso 5.4: Commit final**

```bash
git add src/app/(dashboard)/admin/tps/page.tsx src/components/admin/GestionTPs.tsx
git commit -m "feat: editor de rúbricas embebido en gestión de TPs"
```

---

## Self-Review

**Cobertura del spec:**
- ✅ `GET /api/rubricas/[id]` — Task 1
- ✅ `DELETE /api/rubricas/[id]/items/[itemId]` — Task 2
- ✅ `EditorRubrica.tsx` con lista + formulario — Task 3
- ✅ `page.tsx` incluye `rubrica.id` — Task 4
- ✅ `GestionTPs.tsx` con botón + modal — Task 5
- ✅ TP sin rúbrica muestra "Sin rúbrica" en lugar del botón
- ✅ Error de GET muestra mensaje dentro del modal
- ✅ Error de DELETE hace rollback local
- ✅ Error de PUT deja el modal abierto con mensaje
- ✅ Formulario condicional: puntajeMaximo solo para NUMÉRICO, opciones solo para CUALITATIVO
- ✅ Peso libre sin validación de suma

**Placeholders:** ninguno — todos los pasos tienen código completo.

**Consistencia de tipos:** `ItemRubrica` definida en `EditorRubrica.tsx` con los mismos campos que el schema de Prisma (`peso: number`, `puntajeMaximo: number | null`, `opcionesCualitativas: string[]`). La interfaz `TP` en `GestionTPs.tsx` agrega `rubricaId: string | null`. El `PUT` envía los campos que el endpoint existente espera.
