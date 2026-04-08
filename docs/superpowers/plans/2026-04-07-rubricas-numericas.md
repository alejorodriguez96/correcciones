# Rúbricas Numéricas con Nota Calculada y Nota Sugerida — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Simplificar el modelo de rúbricas a solo ítems numéricos con un valor fijo (positivo/negativo), y agregar nota calculada (automática) + nota sugerida (manual del corrector) en la corrección.

**Architecture:** Rewrite limpio del schema de Prisma, reemplazo de la función de cálculo, y actualización de todos los componentes y API routes que referencian los campos eliminados. Sin compatibilidad hacia atrás — la DB se puede resetear.

**Tech Stack:** Next.js 14 App Router, Prisma ORM, PostgreSQL, React, TypeScript, Vitest

---

## File Map

| Archivo | Cambio |
|---|---|
| `prisma/schema.prisma` | Simplificar ItemRubrica, ItemCorreccion, Correccion, TP; eliminar enums |
| `src/lib/calculos.ts` | Reemplazar `calcularNotaFinal` → `calcularNotaCalculada` |
| `src/lib/markdown.ts` | Actualizar tipos y lógica al nuevo modelo |
| `tests/lib/calculos.test.ts` | Reescribir tests para nueva función |
| `tests/lib/markdown.test.ts` | Reescribir tests para nuevo contrato |
| `src/app/api/rubricas/[id]/items/route.ts` | Aceptar `valor` en lugar de tipo/peso/puntajeMaximo/opciones |
| `src/app/api/correcciones/[id]/route.ts` | Calcular notaCalculada, aceptar notaSugerida, eliminar tipo/peso/valorCualitativo |
| `src/app/api/tps/route.ts` | Eliminar tipoEvaluacion |
| `src/app/api/tps/[id]/route.ts` | Eliminar tipoEvaluacion |
| `src/app/api/metricas/route.ts` | notaFinal → notaSugerida |
| `src/app/api/exportar/notas/route.ts` | notaFinal → notaSugerida |
| `src/components/admin/EditorRubrica.tsx` | Simplificar: solo campo `valor` |
| `src/components/admin/GestionTPs.tsx` | Eliminar tipoEvaluacion |
| `src/components/correcciones/ItemRubricaForm.tsx` | Solo input numérico con hint de valor |
| `src/components/correcciones/FormularioCorreccion.tsx` | Agregar notaSugerida, dividir sección de nota |
| `src/components/correcciones/TextoMarkdown.tsx` | Actualizar tipos |
| `src/components/correcciones/FiltrosHistorial.tsx` | notaFinal → notaSugerida |
| `src/components/revision/PanelComparacion.tsx` | notaFinal/valorCualitativo → notaSugerida |
| `src/components/revision/TablaRevision.tsx` | notaFinal → notaSugerida |
| `src/app/(dashboard)/correccion/[id]/page.tsx` | Actualizar props al nuevo modelo |
| `src/app/(dashboard)/revision/[id]/page.tsx` | Actualizar props al nuevo modelo |
| `src/app/(dashboard)/revision/page.tsx` | notaFinal → notaSugerida |
| `src/app/(dashboard)/historial/page.tsx` | notaFinal → notaSugerida |
| `src/app/(dashboard)/admin/tps/page.tsx` | Eliminar tipoEvaluacion del select |

---

## Task 1: Schema de Prisma

**Files:**
- Modify: `prisma/schema.prisma`

- [ ] **Step 1: Actualizar schema.prisma**

Reemplazar los modelos afectados. El schema completo de los modelos a cambiar queda así:

```prisma
model TP {
  id          String    @id @default(cuid())
  titulo      String
  descripcion String?
  semana      DateTime  @db.Date
  notaMaxima  Decimal?  @map("nota_maxima") @db.Decimal(5, 2)
  rubricaId   String?   @map("rubrica_id")
  activo      Boolean   @default(true)
  creadoEn    DateTime  @default(now()) @map("creado_en")

  rubrica  Rubrica?  @relation(fields: [rubricaId], references: [id])
  entregas Entrega[]

  @@map("tps")
}

model ItemRubrica {
  id          String   @id @default(cuid())
  rubricaId   String   @map("rubrica_id")
  titulo      String
  descripcion String?
  valor       Decimal  @db.Decimal(5, 2)
  orden       Int      @default(0)

  rubrica         Rubrica          @relation(fields: [rubricaId], references: [id], onDelete: Cascade)
  itemsCorreccion ItemCorreccion[]

  @@map("items_rubrica")
}

model ItemCorreccion {
  id            String   @id @default(cuid())
  correccionId  String   @map("correccion_id")
  itemRubricaId String   @map("item_rubrica_id")
  puntaje       Decimal? @db.Decimal(5, 2)
  comentario    String?

  correccion  Correccion  @relation(fields: [correccionId], references: [id], onDelete: Cascade)
  itemRubrica ItemRubrica @relation(fields: [itemRubricaId], references: [id])

  @@map("items_correccion")
}

model Correccion {
  id                String           @id @default(cuid())
  asignacionId      String           @map("asignacion_id")
  estado            EstadoCorreccion @default(BORRADOR)
  comentarioGeneral String?          @map("comentario_general")
  notaCalculada     Decimal?         @map("nota_calculada") @db.Decimal(5, 2)
  notaSugerida      Decimal?         @map("nota_sugerida") @db.Decimal(5, 2)
  aprobadaPorId     String?          @map("aprobada_por")
  aprobadaEn        DateTime?        @map("aprobada_en")
  comentarioRevisor String?          @map("comentario_revisor")
  creadaEn          DateTime         @default(now()) @map("creado_en")
  actualizadaEn     DateTime         @updatedAt @map("actualizada_en")

  asignacion  Asignacion      @relation(fields: [asignacionId], references: [id])
  aprobadaPor Usuario?        @relation("AprobadaPor", fields: [aprobadaPorId], references: [id])
  items       ItemCorreccion[]
  auditLog    AuditLog[]

  @@map("correcciones")
}
```

También eliminar los enums `TipoItem` y `TipoEvaluacion` del archivo completo.

- [ ] **Step 2: Correr migración**

```bash
npx prisma migrate dev --name rubricas-numericas
```

Esperado: migración generada y aplicada exitosamente.

- [ ] **Step 3: Verificar que Prisma genera el cliente**

```bash
npx prisma generate
```

Esperado: sin errores.

- [ ] **Step 4: Commit**

```bash
git add prisma/
git commit -m "feat: schema — rubricas numéricas, nota calculada y sugerida"
```

---

## Task 2: calculos.ts (TDD)

**Files:**
- Modify: `src/lib/calculos.ts`
- Modify: `tests/lib/calculos.test.ts`

- [ ] **Step 1: Escribir tests que fallan**

Reemplazar el contenido de `tests/lib/calculos.test.ts`:

```typescript
import { describe, it, expect } from 'vitest'
import { calcularNotaCalculada } from '@/lib/calculos'

describe('calcularNotaCalculada', () => {
  it('retorna null si no hay puntajes ingresados', () => {
    expect(calcularNotaCalculada([null, null])).toBeNull()
  })

  it('retorna null si el array está vacío', () => {
    expect(calcularNotaCalculada([])).toBeNull()
  })

  it('suma los puntajes ingresados', () => {
    expect(calcularNotaCalculada([10, -2, -3])).toBe(5)
  })

  it('retorna 0 cuando la suma es negativa', () => {
    expect(calcularNotaCalculada([-5, -3])).toBe(0)
  })

  it('ignora los puntajes null en la suma', () => {
    expect(calcularNotaCalculada([10, null, -2])).toBe(8)
  })

  it('retorna el valor exacto cuando hay un único puntaje positivo', () => {
    expect(calcularNotaCalculada([10])).toBe(10)
  })

  it('retorna 0 si la suma da exactamente 0', () => {
    expect(calcularNotaCalculada([5, -5])).toBe(0)
  })
})
```

- [ ] **Step 2: Verificar que los tests fallan**

```bash
npx vitest run tests/lib/calculos.test.ts
```

Esperado: FAIL — `calcularNotaCalculada is not a function` o similar.

- [ ] **Step 3: Reemplazar calculos.ts**

```typescript
export function calcularNotaCalculada(puntajes: (number | null)[]): number | null {
  const validos = puntajes.filter((p): p is number => p !== null)
  if (validos.length === 0) return null
  return Math.max(0, validos.reduce((acc, p) => acc + p, 0))
}
```

- [ ] **Step 4: Verificar que los tests pasan**

```bash
npx vitest run tests/lib/calculos.test.ts
```

Esperado: 7 tests PASS.

- [ ] **Step 5: Commit**

```bash
git add src/lib/calculos.ts tests/lib/calculos.test.ts
git commit -m "feat: calcularNotaCalculada — suma de puntajes con mínimo 0"
```

---

## Task 3: markdown.ts (TDD)

**Files:**
- Modify: `src/lib/markdown.ts`
- Modify: `tests/lib/markdown.test.ts`

- [ ] **Step 1: Escribir tests que fallan**

Reemplazar el contenido de `tests/lib/markdown.test.ts`:

```typescript
import { describe, it, expect } from 'vitest'
import { generarTextoMarkdown } from '@/lib/markdown'

const correccionBase = {
  tp: { titulo: 'TP3 - Manejo de excepciones' },
  alumno: { nombre: 'María García', legajo: '12345' },
  correccion: {
    comentarioGeneral: 'Buen trabajo en general, faltó manejo de casos borde.',
    notaSugerida: 8.5,
    notaCalculada: 7,
    items: [
      { titulo: 'Manejo de errores', puntaje: 9, comentario: 'Muy bien implementado.' },
      { titulo: 'Casos borde', puntaje: -2, comentario: null },
    ],
  },
}

describe('generarTextoMarkdown', () => {
  it('incluye el título del TP', () => {
    expect(generarTextoMarkdown(correccionBase)).toContain('TP3 - Manejo de excepciones')
  })

  it('incluye nombre y legajo del alumno', () => {
    const texto = generarTextoMarkdown(correccionBase)
    expect(texto).toContain('María García')
    expect(texto).toContain('12345')
  })

  it('incluye los ítems con su puntaje', () => {
    const texto = generarTextoMarkdown(correccionBase)
    expect(texto).toContain('Manejo de errores')
    expect(texto).toContain('9')
    expect(texto).toContain('Casos borde')
    expect(texto).toContain('-2')
  })

  it('incluye comentario de ítem cuando existe', () => {
    expect(generarTextoMarkdown(correccionBase)).toContain('Muy bien implementado.')
  })

  it('incluye el comentario general', () => {
    expect(generarTextoMarkdown(correccionBase)).toContain('Buen trabajo en general')
  })

  it('muestra notaSugerida cuando está presente', () => {
    expect(generarTextoMarkdown(correccionBase)).toContain('8.5')
  })

  it('muestra notaCalculada cuando no hay notaSugerida', () => {
    const entrada = {
      ...correccionBase,
      correccion: { ...correccionBase.correccion, notaSugerida: null },
    }
    expect(generarTextoMarkdown(entrada)).toContain('7')
  })

  it('no incluye nota si ambas son null', () => {
    const entrada = {
      ...correccionBase,
      correccion: { ...correccionBase.correccion, notaSugerida: null, notaCalculada: null },
    }
    expect(generarTextoMarkdown(entrada)).not.toContain('Nota')
  })

  it('maneja ítem sin comentario sin romper', () => {
    const texto = generarTextoMarkdown(correccionBase)
    expect(texto).toContain('Casos borde')
  })
})
```

- [ ] **Step 2: Verificar que los tests fallan**

```bash
npx vitest run tests/lib/markdown.test.ts
```

Esperado: varios FAIL por incompatibilidad de tipos.

- [ ] **Step 3: Reemplazar markdown.ts**

```typescript
type ItemMarkdown = {
  titulo: string
  puntaje: number | null
  comentario: string | null
}

type EntradaMarkdown = {
  tp: { titulo: string }
  alumno: { nombre: string; legajo: string }
  correccion: {
    comentarioGeneral: string | null
    notaSugerida: number | null
    notaCalculada: number | null
    items: ItemMarkdown[]
  }
}

export function generarTextoMarkdown(entrada: EntradaMarkdown): string {
  const { tp, alumno, correccion } = entrada
  const lineas: string[] = []

  lineas.push(`## Corrección: ${tp.titulo}`)
  lineas.push(`**Alumno:** ${alumno.nombre} (Legajo: ${alumno.legajo})`)
  lineas.push('')
  lineas.push('### Evaluación por ítem')
  lineas.push('')

  for (const item of correccion.items) {
    const puntaje = item.puntaje !== null ? String(item.puntaje) : 'Sin evaluar'
    lineas.push(`**${item.titulo}:** ${puntaje}`)
    if (item.comentario) {
      lineas.push(`> ${item.comentario}`)
    }
    lineas.push('')
  }

  if (correccion.comentarioGeneral) {
    lineas.push('### Comentario general')
    lineas.push('')
    lineas.push(correccion.comentarioGeneral)
    lineas.push('')
  }

  const nota = correccion.notaSugerida ?? correccion.notaCalculada
  if (nota !== null) {
    lineas.push(`**Nota final: ${nota}**`)
  }

  return lineas.join('\n')
}
```

- [ ] **Step 4: Verificar que los tests pasan**

```bash
npx vitest run tests/lib/markdown.test.ts
```

Esperado: 9 tests PASS.

- [ ] **Step 5: Commit**

```bash
git add src/lib/markdown.ts tests/lib/markdown.test.ts
git commit -m "feat: markdown — nuevo modelo de ítems y notas"
```

---

## Task 4: API rubricas/[id]/items

**Files:**
- Modify: `src/app/api/rubricas/[id]/items/route.ts`

- [ ] **Step 1: Reemplazar el contenido del archivo**

```typescript
import { NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function POST(
  request: Request,
  { params }: { params: { id: string } }
) {
  const session = await auth()
  if (!session || session.user.rol !== 'ADMIN') {
    return NextResponse.json({ error: 'No autorizado' }, { status: 403 })
  }

  const body = await request.json()
  const { titulo, descripcion, valor, orden } = body

  const item = await prisma.itemRubrica.create({
    data: {
      rubricaId: params.id,
      titulo,
      descripcion,
      valor: Number(valor),
      orden: orden ?? 0,
    },
  })

  return NextResponse.json(item, { status: 201 })
}

export async function PUT(
  request: Request,
  { params }: { params: { id: string } }
) {
  const session = await auth()
  if (!session || session.user.rol !== 'ADMIN') {
    return NextResponse.json({ error: 'No autorizado' }, { status: 403 })
  }

  const body = await request.json()
  const { items } = body as {
    items: Array<{
      titulo: string
      descripcion?: string
      valor: number
      orden: number
    }>
  }

  await prisma.$transaction([
    prisma.itemRubrica.deleteMany({ where: { rubricaId: params.id } }),
    prisma.itemRubrica.createMany({
      data: items.map((item) => ({
        rubricaId: params.id,
        titulo: item.titulo,
        descripcion: item.descripcion,
        valor: item.valor,
        orden: item.orden,
      })),
    }),
  ])

  const rubrica = await prisma.rubrica.findUnique({
    where: { id: params.id },
    include: { items: { orderBy: { orden: 'asc' } } },
  })

  return NextResponse.json(rubrica)
}
```

- [ ] **Step 2: Commit**

```bash
git add src/app/api/rubricas/
git commit -m "feat: API rubricas items — campo valor en lugar de tipo/peso/puntajeMaximo"
```

---

## Task 5: API correcciones/[id] PUT

**Files:**
- Modify: `src/app/api/correcciones/[id]/route.ts`

- [ ] **Step 1: Actualizar el handler PUT**

Reemplazar las líneas del PUT (desde `const body = await request.json()` hasta el final de la función):

```typescript
// PUT /api/correcciones/[id] — guardar borrador o enviar a revisión
export async function PUT(
  request: Request,
  { params }: { params: { id: string } }
) {
  const session = await auth()
  if (!session) return NextResponse.json({ error: 'No autorizado' }, { status: 403 })

  const correccionExistente = await prisma.correccion.findUnique({
    where: { id: params.id },
    include: {
      asignacion: {
        include: {
          entrega: { include: { tp: true } },
        },
      },
    },
  })

  if (!correccionExistente) return NextResponse.json({ error: 'No encontrada' }, { status: 404 })

  if (
    !puedeEditarCorreccion(session.user, {
      estado: correccionExistente.estado,
      asignacion: { docenteId: correccionExistente.asignacion.docenteId },
    })
  ) {
    return NextResponse.json({ error: 'No autorizado' }, { status: 403 })
  }

  const body = await request.json()
  const { comentarioGeneral, items, notaSugerida, enviarARevision } = body

  const tp = correccionExistente.asignacion.entrega.tp
  const notaCalculada = calcularNotaCalculada(
    (items ?? []).map((i: { puntaje: number | null }) => i.puntaje ?? null)
  )

  const notaMaxima = tp.notaMaxima ? Number(tp.notaMaxima) : 10
  if (notaSugerida !== null && notaSugerida !== undefined) {
    if (Number(notaSugerida) < 0 || Number(notaSugerida) > notaMaxima) {
      return NextResponse.json(
        { error: `notaSugerida debe estar entre 0 y ${notaMaxima}` },
        { status: 400 }
      )
    }
  }

  const nuevoEstado: EstadoCorreccion = enviarARevision ? 'PENDIENTE_REVISION' : 'BORRADOR'

  const correccion = await prisma.$transaction(async (tx) => {
    await tx.itemCorreccion.deleteMany({ where: { correccionId: params.id } })

    if (items?.length) {
      await tx.itemCorreccion.createMany({
        data: items.map((item: {
          itemRubricaId: string
          puntaje?: number
          comentario?: string
        }) => ({
          correccionId: params.id,
          itemRubricaId: item.itemRubricaId,
          puntaje: item.puntaje ?? null,
          comentario: item.comentario ?? null,
        })),
      })
    }

    const updated = await tx.correccion.update({
      where: { id: params.id },
      data: {
        comentarioGeneral,
        notaCalculada,
        notaSugerida: notaSugerida !== undefined ? notaSugerida : null,
        estado: nuevoEstado,
      },
      include: { items: { include: { itemRubrica: true } } },
    })

    await tx.auditLog.create({
      data: {
        correccionId: params.id,
        accion: nuevoEstado === 'PENDIENTE_REVISION' ? 'enviada_a_revision' : 'guardado_borrador',
        usuarioId: session.user.id,
      },
    })

    return updated
  })

  return NextResponse.json(correccion)
}
```

Actualizar también el import al inicio del archivo: cambiar `calcularNotaFinal` por `calcularNotaCalculada`:

```typescript
import { calcularNotaCalculada } from '@/lib/calculos'
```

- [ ] **Step 2: Commit**

```bash
git add src/app/api/correcciones/[id]/route.ts
git commit -m "feat: API correcciones — notaCalculada automática y notaSugerida manual"
```

---

## Task 6: API tps (POST + PATCH)

**Files:**
- Modify: `src/app/api/tps/route.ts`
- Modify: `src/app/api/tps/[id]/route.ts`

- [ ] **Step 1: Actualizar POST /api/tps**

Reemplazar el contenido de `src/app/api/tps/route.ts`:

```typescript
import { NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function GET() {
  const session = await auth()
  if (!session) return NextResponse.json({ error: 'No autorizado' }, { status: 403 })

  const tps = await prisma.tP.findMany({
    include: { rubrica: { include: { items: { orderBy: { orden: 'asc' } } } } },
    orderBy: { semana: 'desc' },
  })

  return NextResponse.json(tps)
}

export async function POST(request: Request) {
  const session = await auth()
  if (!session || session.user.rol !== 'ADMIN') {
    return NextResponse.json({ error: 'No autorizado' }, { status: 403 })
  }

  const body = await request.json()
  const { titulo, descripcion, semana, notaMaxima } = body

  if (!titulo || !semana) {
    return NextResponse.json({ error: 'Faltan campos requeridos' }, { status: 400 })
  }

  const tp = await prisma.tP.create({
    data: {
      titulo,
      descripcion,
      semana: new Date(semana),
      notaMaxima: notaMaxima ? Number(notaMaxima) : null,
      rubrica: {
        create: { nombre: `Rúbrica de ${titulo}` },
      },
    },
    include: { rubrica: true },
  })

  return NextResponse.json(tp, { status: 201 })
}
```

- [ ] **Step 2: Actualizar PATCH /api/tps/[id]**

Reemplazar el contenido de `src/app/api/tps/[id]/route.ts`:

```typescript
import { NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function GET(
  _request: Request,
  { params }: { params: { id: string } }
) {
  const session = await auth()
  if (!session) return NextResponse.json({ error: 'No autorizado' }, { status: 403 })

  const tp = await prisma.tP.findUnique({
    where: { id: params.id },
    include: { rubrica: { include: { items: { orderBy: { orden: 'asc' } } } } },
  })

  if (!tp) return NextResponse.json({ error: 'No encontrado' }, { status: 404 })
  return NextResponse.json(tp)
}

export async function PATCH(
  request: Request,
  { params }: { params: { id: string } }
) {
  const session = await auth()
  if (!session || session.user.rol !== 'ADMIN') {
    return NextResponse.json({ error: 'No autorizado' }, { status: 403 })
  }

  const body = await request.json()
  const { titulo, descripcion, semana, notaMaxima, activo } = body

  const tp = await prisma.tP.update({
    where: { id: params.id },
    data: {
      titulo,
      descripcion,
      semana: semana ? new Date(semana) : undefined,
      notaMaxima: notaMaxima !== undefined ? (notaMaxima ? Number(notaMaxima) : null) : undefined,
      activo,
    },
    include: { rubrica: { include: { items: { orderBy: { orden: 'asc' } } } } },
  })

  return NextResponse.json(tp)
}
```

- [ ] **Step 3: Commit**

```bash
git add src/app/api/tps/
git commit -m "feat: API tps — eliminar tipoEvaluacion"
```

---

## Task 7: API metricas + exportar notas

**Files:**
- Modify: `src/app/api/metricas/route.ts`
- Modify: `src/app/api/exportar/notas/route.ts`

- [ ] **Step 1: Actualizar metricas**

En `src/app/api/metricas/route.ts`, cambiar las referencias a `notaFinal` por `notaSugerida`:

```typescript
  const correccionesAprobadas = await prisma.correccion.findMany({
    where: { estado: 'APROBADA', notaSugerida: { not: null }, asignacion: filtroAsignacion },
    select: { notaSugerida: true, creadaEn: true, aprobadaEn: true },
  })

  const notas = correccionesAprobadas.map((c) => Number(c.notaSugerida))
```

- [ ] **Step 2: Actualizar exportar notas**

En `src/app/api/exportar/notas/route.ts`, cambiar dos cosas:

Línea del header CSV:
```typescript
['Legajo', 'Alumno', 'TP', 'Semana', 'Nota Sugerida', 'Docente Corrector', 'Aprobada Por', 'Fecha Aprobación'],
```

Línea de la nota en el map:
```typescript
      c.notaSugerida !== null ? Number(c.notaSugerida).toString() : '',
```

- [ ] **Step 3: Commit**

```bash
git add src/app/api/metricas/route.ts src/app/api/exportar/notas/route.ts
git commit -m "feat: API metricas y exportar — notaFinal → notaSugerida"
```

---

## Task 8: EditorRubrica (admin)

**Files:**
- Modify: `src/components/admin/EditorRubrica.tsx`

- [ ] **Step 1: Reemplazar el componente**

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
```

- [ ] **Step 2: Commit**

```bash
git add src/components/admin/EditorRubrica.tsx
git commit -m "feat: EditorRubrica — simplificar a campo valor numérico"
```

---

## Task 9: ItemRubricaForm

**Files:**
- Modify: `src/components/correcciones/ItemRubricaForm.tsx`

- [ ] **Step 1: Reemplazar el componente**

```typescript
'use client'

import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'

interface ItemRubrica {
  id: string
  titulo: string
  descripcion: string | null
  valor: number
}

interface ValorItem {
  itemRubricaId: string
  puntaje: number | null
  comentario: string | null
}

interface Props {
  item: ItemRubrica
  valor: ValorItem
  onChange: (valor: ValorItem) => void
  readonly?: boolean
}

export function ItemRubricaForm({ item, valor, onChange, readonly = false }: Props) {
  return (
    <div className="border rounded-lg p-4 space-y-3 bg-white">
      <div>
        <h3 className="font-medium text-slate-900">{item.titulo}</h3>
        {item.descripcion && (
          <p className="text-sm text-slate-500 mt-1">{item.descripcion}</p>
        )}
      </div>

      <div>
        <Label>
          Puntaje
          <span className="text-slate-400 font-normal ml-2 text-xs">
            (sugerido: {item.valor > 0 ? `+${item.valor}` : item.valor})
          </span>
        </Label>
        <Input
          type="number"
          step={1}
          value={valor.puntaje ?? ''}
          onChange={(e) =>
            onChange({
              ...valor,
              puntaje: e.target.value !== '' ? Number(e.target.value) : null,
            })
          }
          disabled={readonly}
          className="mt-1 w-32"
        />
      </div>

      <div>
        <Label>Comentario (opcional)</Label>
        <Textarea
          value={valor.comentario ?? ''}
          onChange={(e) => onChange({ ...valor, comentario: e.target.value || null })}
          disabled={readonly}
          placeholder="Observación sobre este ítem..."
          rows={2}
          className="mt-1"
        />
      </div>
    </div>
  )
}
```

- [ ] **Step 2: Commit**

```bash
git add src/components/correcciones/ItemRubricaForm.tsx
git commit -m "feat: ItemRubricaForm — puntaje libre con hint de valor sugerido"
```

---

## Task 10: FormularioCorreccion + TextoMarkdown

**Files:**
- Modify: `src/components/correcciones/FormularioCorreccion.tsx`
- Modify: `src/components/correcciones/TextoMarkdown.tsx`

- [ ] **Step 1: Reemplazar FormularioCorreccion.tsx**

```typescript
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
  alumno: { nombre: string; legajo: string }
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
```

- [ ] **Step 2: Actualizar TextoMarkdown.tsx**

```typescript
'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { generarTextoMarkdown } from '@/lib/markdown'

interface Props {
  tp: { titulo: string }
  alumno: { nombre: string; legajo: string }
  correccion: {
    comentarioGeneral: string | null
    notaSugerida: number | null
    notaCalculada: number | null
    items: Array<{
      titulo: string
      puntaje: number | null
      comentario: string | null
    }>
  }
}

export function TextoMarkdown({ tp, alumno, correccion }: Props) {
  const [copiado, setCopiado] = useState(false)
  const texto = generarTextoMarkdown({ tp, alumno, correccion })

  async function copiar() {
    await navigator.clipboard.writeText(texto)
    setCopiado(true)
    setTimeout(() => setCopiado(false), 2000)
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="font-medium text-slate-700">Texto para GitLab (Markdown)</h3>
        <Button onClick={copiar} variant="outline" size="sm">
          {copiado ? '✓ Copiado' : 'Copiar'}
        </Button>
      </div>
      <pre className="bg-slate-50 border rounded p-4 text-sm whitespace-pre-wrap font-mono text-slate-700 max-h-64 overflow-y-auto">
        {texto}
      </pre>
    </div>
  )
}
```

- [ ] **Step 3: Commit**

```bash
git add src/components/correcciones/FormularioCorreccion.tsx src/components/correcciones/TextoMarkdown.tsx
git commit -m "feat: FormularioCorreccion — nota calculada + nota sugerida manual"
```

---

## Task 11: Componentes de revisión

**Files:**
- Modify: `src/components/revision/PanelComparacion.tsx`
- Modify: `src/components/revision/TablaRevision.tsx`
- Modify: `src/components/correcciones/FiltrosHistorial.tsx`

- [ ] **Step 1: Actualizar PanelComparacion.tsx**

Cambiar las interfaces y las referencias en el JSX:

```typescript
interface OtraCorreccion {
  id: string
  notaSugerida: number | null
  asignacion: {
    docente: { nombre: string }
    entrega: { alumno: { nombre: string } }
  }
  items: Array<{
    itemRubrica: { titulo: string }
    puntaje: number | null
  }>
}
```

En el JSX, cambiar:
- `{otra.notaFinal ?? '—'}` → `{otra.notaSugerida ?? '—'}`
- `{item.puntaje ?? item.valorCualitativo ?? '—'}` → `{item.puntaje ?? '—'}`

- [ ] **Step 2: Actualizar TablaRevision.tsx**

Cambiar la interfaz:
```typescript
interface Correccion {
  id: string
  notaSugerida: number | null
  asignacion: {
    entrega: {
      alumno: { nombre: string; legajo: string }
      tp: { titulo: string }
    }
    docente: { nombre: string }
  }
}
```

En el JSX, cambiar:
- `{c.notaFinal ?? '—'}` → `{c.notaSugerida ?? '—'}`

- [ ] **Step 3: Actualizar FiltrosHistorial.tsx**

En la interfaz del array `correcciones` (línea ~25):
- `notaFinal: number | null` → `notaSugerida: number | null`

En el JSX (línea ~164):
- `{c.notaFinal ?? '—'}` → `{c.notaSugerida ?? '—'}`

- [ ] **Step 4: Commit**

```bash
git add src/components/revision/ src/components/correcciones/FiltrosHistorial.tsx
git commit -m "feat: componentes revision y historial — notaFinal → notaSugerida"
```

---

## Task 12: Pages correccion/[id] y revision/[id]

**Files:**
- Modify: `src/app/(dashboard)/correccion/[id]/page.tsx`
- Modify: `src/app/(dashboard)/revision/[id]/page.tsx`

- [ ] **Step 1: Actualizar correccion/[id]/page.tsx**

Reemplazar el bloque `<FormularioCorreccion ...>` y su preparación de datos:

```typescript
      <FormularioCorreccion
        correccion={{
          id: correccion.id,
          estado: correccion.estado,
          comentarioGeneral: correccion.comentarioGeneral,
          notaSugerida: correccion.notaSugerida ? Number(correccion.notaSugerida) : null,
          comentarioRevisor: correccion.comentarioRevisor,
          items: correccion.items.map((i) => ({
            itemRubricaId: i.itemRubricaId,
            puntaje: i.puntaje ? Number(i.puntaje) : null,
            comentario: i.comentario,
          })),
        }}
        tpId={entrega.tp.id}
        tp={{
          titulo: entrega.tp.titulo,
          notaMaxima: entrega.tp.notaMaxima ? Number(entrega.tp.notaMaxima) : null,
          rubrica: {
            items: (entrega.tp.rubrica?.items ?? []).map((item) => ({
              id: item.id,
              titulo: item.titulo,
              descripcion: item.descripcion,
              valor: Number(item.valor),
            })),
          },
        }}
        alumno={{ nombre: entrega.alumno.nombre, legajo: entrega.alumno.legajo }}
        urlMr={entrega.urlMr}
      />
```

- [ ] **Step 2: Actualizar revision/[id]/page.tsx**

Igual que el paso anterior para el bloque `<FormularioCorreccion>`. Además, actualizar el bloque `<PanelComparacion>`:

```typescript
      {otrasCorrecciones.length > 0 && (
        <PanelComparacion
          otrasCorrecciones={otrasCorrecciones.map((c) => ({
            id: c.id,
            notaSugerida: c.notaSugerida ? Number(c.notaSugerida) : null,
            asignacion: {
              docente: { nombre: c.asignacion.docente.nombre },
              entrega: { alumno: { nombre: c.asignacion.entrega.alumno.nombre } },
            },
            items: c.items.map((i) => ({
              itemRubrica: { titulo: i.itemRubrica.titulo },
              puntaje: i.puntaje ? Number(i.puntaje) : null,
            })),
          }))}
        />
      )}
```

- [ ] **Step 3: Commit**

```bash
git add "src/app/(dashboard)/correccion/" "src/app/(dashboard)/revision/[id]/"
git commit -m "feat: pages correccion y revision — actualizar props al nuevo modelo"
```

---

## Task 13: Pages revision (lista), historial, admin tps

**Files:**
- Modify: `src/app/(dashboard)/revision/page.tsx`
- Modify: `src/app/(dashboard)/historial/page.tsx`
- Modify: `src/app/(dashboard)/admin/tps/page.tsx`
- Modify: `src/components/admin/GestionTPs.tsx`

- [ ] **Step 1: Actualizar revision/page.tsx**

Cambiar el map de `pendientes` que prepara los datos para `TablaRevision`:

```typescript
      correcciones={pendientes.map((c) => ({
        id: c.id,
        notaSugerida: c.notaSugerida ? Number(c.notaSugerida) : null,
        asignacion: {
          entrega: {
            alumno: {
              nombre: c.asignacion.entrega.alumno.nombre,
              legajo: c.asignacion.entrega.alumno.legajo,
            },
            tp: { titulo: c.asignacion.entrega.tp.titulo },
          },
          docente: { nombre: c.asignacion.docente.nombre },
        },
      }))}
```

- [ ] **Step 2: Actualizar historial/page.tsx**

Cambiar el map de `correcciones` en el bloque `<FiltrosHistorial>`:

```typescript
        correcciones={correcciones.map((c) => ({
          id: c.id,
          estado: c.estado,
          notaSugerida: c.notaSugerida ? Number(c.notaSugerida) : null,
          actualizadaEn: c.actualizadaEn,
          alumno: c.asignacion.entrega.alumno,
          tp: c.asignacion.entrega.tp,
          docente: c.asignacion.docente,
          aprobadaPor: c.aprobadaPor,
        }))}
```

- [ ] **Step 3: Actualizar admin/tps/page.tsx**

Eliminar `tipoEvaluacion: true` del `select` y del map resultante:

```typescript
  const tps = await prisma.tP.findMany({
    select: {
      id: true,
      titulo: true,
      descripcion: true,
      semana: true,
      notaMaxima: true,
      activo: true,
      rubrica: { select: { id: true } },
    },
    orderBy: { semana: 'desc' },
  })

  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-900 mb-6">Gestión de TPs</h1>
      <GestionTPs
        tps={tps.map(({ rubrica, notaMaxima, ...t }) => ({
          ...t,
          notaMaxima: notaMaxima ? Number(notaMaxima) : null,
          rubricaId: rubrica?.id ?? null,
        }))}
      />
    </div>
  )
```

- [ ] **Step 4: Actualizar GestionTPs.tsx**

Cambios en este componente:

**Interface TP** — eliminar `tipoEvaluacion`:
```typescript
interface TP {
  id: string
  titulo: string
  descripcion: string | null
  semana: Date | string
  notaMaxima: number | null
  activo: boolean
  rubricaId: string | null
}
```

**Estado** — eliminar `tipoEvaluacion` state (línea `const [tipoEvaluacion, ...]`) y reemplazar `notaMaxima` default a `'10'` sin condición.

**Función `crearTP`** — cambiar la construcción del body:
```typescript
    const body: Record<string, unknown> = { titulo, descripcion, semana, notaMaxima: Number(notaMaxima) }
```

**Tabla** — eliminar la columna "Tipo" y su `<TableHead>` y `<TableCell>` correspondientes (el badge de `tipoEvaluacion`).

**Formulario** — eliminar el `<div>` con el select de tipo de evaluación y el guard `{tipoEvaluacion !== 'CUALITATIVA' && ...}` (siempre mostrar el campo nota máxima):
```tsx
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
```

- [ ] **Step 5: Verificar TypeScript**

```bash
npx tsc --noEmit
```

Esperado: 0 errores. Si hay errores, corregirlos antes de continuar.

- [ ] **Step 6: Correr todos los tests**

```bash
npx vitest run
```

Esperado: todos los tests pasan.

- [ ] **Step 7: Commit final**

```bash
git add "src/app/(dashboard)/revision/page.tsx" "src/app/(dashboard)/historial/page.tsx" "src/app/(dashboard)/admin/tps/page.tsx" src/components/admin/GestionTPs.tsx
git commit -m "feat: pages historial, revision y admin tps — eliminar tipoEvaluacion, notaFinal → notaSugerida"
```
