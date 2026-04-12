# Canvas Student Sync Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add a "Sincronizar con Canvas" button to the admin alumnos page that fetches students from a Canvas course and upserts/deactivates them in the platform.

**Architecture:** A new `src/lib/canvas.ts` module handles fetching and parsing students from the Canvas API (including pagination). A new `POST /api/alumnos/canvas-sync` route uses that module to upsert alumnos by `canvasId` and deactivate those no longer in Canvas. The admin UI gets a sync button with inline result feedback.

**Tech Stack:** Next.js 14 App Router, Prisma 5, PostgreSQL, Vitest, Canvas REST API v1

---

## File Map

| File | Action | Responsibility |
|------|--------|----------------|
| `prisma/schema.prisma` | Modify | Make `legajo` optional, add `canvasId` field |
| `src/lib/canvas.ts` | Create | Canvas API client: fetch students with pagination, parse response |
| `src/app/api/alumnos/canvas-sync/route.ts` | Create | POST endpoint: upsert + deactivate logic |
| `src/app/(dashboard)/admin/alumnos/page.tsx` | Modify | Filter `activo: true` in Prisma query |
| `src/components/admin/GestionAlumnos.tsx` | Modify | Add sync button with loading state and result feedback |
| `tests/lib/canvas.test.ts` | Create | Unit tests for Canvas response parsing logic |

---

## Task 1: Schema — make `legajo` optional and add `canvasId`

**Files:**
- Modify: `prisma/schema.prisma`

- [ ] **Step 1: Edit schema.prisma**

In `prisma/schema.prisma`, replace the `Alumno` model with:

```prisma
model Alumno {
  id       String  @id @default(cuid())
  nombre   String
  legajo   String? @unique
  email    String?
  activo   Boolean @default(true)
  canvasId String? @unique @map("canvas_id")

  entregas Entrega[]

  @@map("alumnos")
}
```

- [ ] **Step 2: Run migration**

```bash
npx prisma migrate dev --name canvas-sync-alumno-fields
```

Expected output: `✔  Your database is now in sync with your schema.`

- [ ] **Step 3: Verify Prisma client regenerated**

```bash
npx prisma generate
```

Expected output: `✔ Generated Prisma Client`

- [ ] **Step 4: Commit**

```bash
git add prisma/schema.prisma prisma/migrations/
git commit -m "feat: make legajo optional and add canvasId to Alumno"
```

---

## Task 2: Canvas API client lib

**Files:**
- Create: `src/lib/canvas.ts`
- Create: `tests/lib/canvas.test.ts`

- [ ] **Step 1: Write failing tests**

Create `tests/lib/canvas.test.ts`:

```typescript
import { describe, it, expect } from 'vitest'
import { parseCanvasStudents } from '@/lib/canvas'

describe('parseCanvasStudents', () => {
  it('maps canvas fields to internal format', () => {
    const raw = [
      { id: 101, name: 'Ana García', login_id: 'ana@uni.edu' },
      { id: 102, name: 'Luis Pérez', login_id: 'luis@uni.edu' },
    ]
    const result = parseCanvasStudents(raw)
    expect(result).toEqual([
      { canvasId: '101', nombre: 'Ana García', email: 'ana@uni.edu' },
      { canvasId: '102', nombre: 'Luis Pérez', email: 'luis@uni.edu' },
    ])
  })

  it('handles missing login_id as null email', () => {
    const raw = [{ id: 99, name: 'Sin Email' }]
    const result = parseCanvasStudents(raw)
    expect(result).toEqual([{ canvasId: '99', nombre: 'Sin Email', email: null }])
  })

  it('filters out entries with no id or name', () => {
    const raw = [
      { id: 1, name: 'Válido', login_id: 'v@uni.edu' },
      { name: 'Sin ID' },
      { id: 2 },
    ]
    const result = parseCanvasStudents(raw)
    expect(result).toHaveLength(1)
    expect(result[0].canvasId).toBe('1')
  })
})
```

- [ ] **Step 2: Run tests to confirm they fail**

```bash
npx vitest run tests/lib/canvas.test.ts
```

Expected: FAIL with `Cannot find module '@/lib/canvas'`

- [ ] **Step 3: Implement `src/lib/canvas.ts`**

Create `src/lib/canvas.ts`:

```typescript
export interface CanvasStudent {
  canvasId: string
  nombre: string
  email: string | null
}

interface RawCanvasUser {
  id?: number
  name?: string
  login_id?: string
}

export function parseCanvasStudents(raw: RawCanvasUser[]): CanvasStudent[] {
  return raw
    .filter((u) => u.id != null && u.name != null)
    .map((u) => ({
      canvasId: String(u.id!),
      nombre: u.name!,
      email: u.login_id ?? null,
    }))
}

export async function fetchCanvasStudents(): Promise<CanvasStudent[]> {
  const baseUrl = process.env.CANVAS_API_URL
  const token = process.env.CANVAS_API_TOKEN
  const courseId = process.env.CANVAS_COURSE_ID

  if (!baseUrl || !token || !courseId) {
    throw new Error('CANVAS_API_URL, CANVAS_API_TOKEN y CANVAS_COURSE_ID son requeridos')
  }

  const allStudents: CanvasStudent[] = []
  let url: string | null =
    `${baseUrl}/api/v1/courses/${courseId}/students?per_page=100`

  while (url) {
    const res = await fetch(url, {
      headers: { Authorization: `Bearer ${token}` },
    })

    if (!res.ok) {
      const text = await res.text()
      throw new Error(`Canvas API error ${res.status}: ${text}`)
    }

    const data: RawCanvasUser[] = await res.json()
    allStudents.push(...parseCanvasStudents(data))

    // Handle pagination via Link header
    const linkHeader = res.headers.get('Link') ?? ''
    const nextMatch = linkHeader.match(/<([^>]+)>;\s*rel="next"/)
    url = nextMatch ? nextMatch[1] : null
  }

  return allStudents
}
```

- [ ] **Step 4: Run tests to confirm they pass**

```bash
npx vitest run tests/lib/canvas.test.ts
```

Expected: PASS (3 tests)

- [ ] **Step 5: Commit**

```bash
git add src/lib/canvas.ts tests/lib/canvas.test.ts
git commit -m "feat: canvas API client with pagination and parsing"
```

---

## Task 3: Sync API endpoint

**Files:**
- Create: `src/app/api/alumnos/canvas-sync/route.ts`

- [ ] **Step 1: Create the route file**

Create `src/app/api/alumnos/canvas-sync/route.ts`:

```typescript
import { NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { fetchCanvasStudents } from '@/lib/canvas'

export async function POST() {
  const session = await auth()
  if (!session || session.user.rol !== 'ADMIN') {
    return NextResponse.json({ error: 'No autorizado' }, { status: 403 })
  }

  // Validate env vars before attempting fetch
  if (!process.env.CANVAS_API_URL || !process.env.CANVAS_API_TOKEN || !process.env.CANVAS_COURSE_ID) {
    return NextResponse.json(
      { error: 'Canvas no está configurado. Verificar CANVAS_API_URL, CANVAS_API_TOKEN y CANVAS_COURSE_ID en el servidor.' },
      { status: 503 }
    )
  }

  let canvasStudents
  try {
    canvasStudents = await fetchCanvasStudents()
  } catch (e) {
    return NextResponse.json(
      { error: `Error al conectar con Canvas: ${(e as Error).message}` },
      { status: 502 }
    )
  }

  const seenCanvasIds = new Set<string>()
  let creados = 0
  let actualizados = 0
  const errores: string[] = []

  for (const student of canvasStudents) {
    seenCanvasIds.add(student.canvasId)
    try {
      const existing = await prisma.alumno.findUnique({
        where: { canvasId: student.canvasId },
      })

      await prisma.alumno.upsert({
        where: { canvasId: student.canvasId },
        update: { nombre: student.nombre, email: student.email, activo: true },
        create: {
          nombre: student.nombre,
          email: student.email,
          canvasId: student.canvasId,
          legajo: null,
        },
      })

      if (existing) {
        actualizados++
      } else {
        creados++
      }
    } catch (e) {
      errores.push(`Error procesando canvas_id ${student.canvasId}: ${(e as Error).message}`)
    }
  }

  // Deactivate canvas-linked alumnos not present in this sync
  const { count: desactivados } = await prisma.alumno.updateMany({
    where: {
      canvasId: { not: null },
      NOT: { canvasId: { in: Array.from(seenCanvasIds) } },
      activo: true,
    },
    data: { activo: false },
  })

  return NextResponse.json({ creados, actualizados, desactivados, errores })
}
```

- [ ] **Step 2: Verify the route is reachable**

Start the dev server and call the endpoint (requires valid session cookie in a real browser, but confirm it compiles):

```bash
npx tsc --noEmit
```

Expected: no TypeScript errors.

- [ ] **Step 3: Commit**

```bash
git add src/app/api/alumnos/canvas-sync/route.ts
git commit -m "feat: POST /api/alumnos/canvas-sync endpoint"
```

---

## Task 4: Filter deactivated alumnos from admin page

**Files:**
- Modify: `src/app/(dashboard)/admin/alumnos/page.tsx`

- [ ] **Step 1: Add `activo: true` filter to the query**

In `src/app/(dashboard)/admin/alumnos/page.tsx`, replace:

```typescript
const alumnos = await prisma.alumno.findMany({
  select: { id: true, nombre: true, legajo: true, email: true },
  orderBy: { nombre: 'asc' },
})
```

with:

```typescript
const alumnos = await prisma.alumno.findMany({
  where: { activo: true },
  select: { id: true, nombre: true, legajo: true, email: true },
  orderBy: { nombre: 'asc' },
})
```

- [ ] **Step 2: Verify TypeScript**

```bash
npx tsc --noEmit
```

Expected: no errors.

- [ ] **Step 3: Commit**

```bash
git add src/app/(dashboard)/admin/alumnos/page.tsx
git commit -m "feat: hide inactive alumnos from admin list"
```

---

## Task 5: Sync button in GestionAlumnos UI

**Files:**
- Modify: `src/components/admin/GestionAlumnos.tsx`

- [ ] **Step 1: Read the current file to find exact insertion points**

Read `src/components/admin/GestionAlumnos.tsx` and locate:
1. The state declarations block (after `const fileRef = useRef...`)
2. The action bar `<div>` that contains the existing buttons

- [ ] **Step 2: Add sync state variables**

In `GestionAlumnos.tsx`, after the existing state declarations (after `const fileRef = useRef<HTMLInputElement>(null)`), add:

```typescript
const [sincronizando, setSincronizando] = useState(false)
const [resultadoSync, setResultadoSync] = useState<{
  creados: number
  actualizados: number
  desactivados: number
  errores: string[]
} | null>(null)
const [errorSync, setErrorSync] = useState('')
```

- [ ] **Step 3: Add sync handler function**

In `GestionAlumnos.tsx`, after the `importarCSV` function, add:

```typescript
async function sincronizarCanvas() {
  setSincronizando(true)
  setResultadoSync(null)
  setErrorSync('')

  const res = await fetch('/api/alumnos/canvas-sync', { method: 'POST' })
  const data = await res.json().catch(() => ({}))

  if (!res.ok) {
    setErrorSync(data.error ?? 'Error al sincronizar')
    setSincronizando(false)
    return
  }

  setResultadoSync(data)
  const actualizados = await fetch('/api/alumnos').then((r) => r.json())
  setAlumnos(actualizados)
  setSincronizando(false)
}
```

- [ ] **Step 4: Add sync button and result display to the JSX**

In the action bar `<div>` that contains existing buttons, add the sync button alongside the others:

```tsx
<Button
  variant="outline"
  onClick={sincronizarCanvas}
  disabled={sincronizando}
>
  {sincronizando ? 'Sincronizando...' : 'Sincronizar con Canvas'}
</Button>
```

After the action bar `<div>`, add result/error feedback:

```tsx
{resultadoSync && (
  <div className="text-sm text-green-700 bg-green-50 border border-green-200 rounded px-3 py-2">
    Sync completado: {resultadoSync.creados} creados, {resultadoSync.actualizados} actualizados,{' '}
    {resultadoSync.desactivados} desactivados
    {resultadoSync.errores.length > 0 && (
      <ul className="mt-1 list-disc list-inside text-red-600">
        {resultadoSync.errores.map((e, i) => (
          <li key={i}>{e}</li>
        ))}
      </ul>
    )}
  </div>
)}
{errorSync && (
  <p className="text-sm text-red-600">{errorSync}</p>
)}
```

- [ ] **Step 5: Verify TypeScript**

```bash
npx tsc --noEmit
```

Expected: no errors.

- [ ] **Step 6: Run full test suite**

```bash
npx vitest run
```

Expected: all tests pass.

- [ ] **Step 7: Commit**

```bash
git add src/components/admin/GestionAlumnos.tsx
git commit -m "feat: add Canvas sync button to admin alumnos page"
```

---

## Self-Review

**Spec coverage:**
- ✅ ENV vars: `CANVAS_API_URL`, `CANVAS_API_TOKEN`, `CANVAS_COURSE_ID` — Task 2 & 3
- ✅ `legajo` optional + `canvasId` field — Task 1
- ✅ `POST /api/alumnos/canvas-sync` upsert by `canvasId` — Task 3
- ✅ Deactivate canvas alumnos not in sync — Task 3
- ✅ Manually created alumnos (no `canvasId`) never touched — Task 3 (`canvasId: { not: null }` filter)
- ✅ `activo: true` filter in page — Task 4
- ✅ Sync button with loading/result/error states — Task 5
- ✅ 503 when env vars missing — Task 3
- ✅ 502 on Canvas network error — Task 3
- ✅ Per-student errors collected without aborting — Task 3
- ✅ Pagination handled — Task 2

**Placeholder scan:** None found.

**Type consistency:** `CanvasStudent` defined in Task 2, consumed in Task 3. `resultadoSync` shape in Task 5 matches the JSON returned by Task 3 route. All consistent.
