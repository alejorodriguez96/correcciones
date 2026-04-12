# Canvas Student Sync — Design Spec

**Date:** 2026-04-12  
**Status:** Approved

## Overview

Allow admins to sync students from a Canvas course into the platform with a single button click. New students are created automatically; students previously imported from Canvas who no longer appear in Canvas are deactivated.

## Environment Variables

Three new env vars required (no UI configuration):

```
CANVAS_API_URL=https://<institution>.instructure.com
CANVAS_API_TOKEN=<token>
CANVAS_COURSE_ID=<numeric course id>
```

If any of these are missing, the sync endpoint returns 503 with a clear message.

## Schema Changes

Two changes to the `Alumno` model:

1. `legajo` becomes optional (`String? @unique`) — Canvas-imported students have no legajo; it can be filled in manually later.
2. New field `canvasId String? @unique @map("canvas_id")` — stores the Canvas numeric user ID, used as the deduplication key on re-sync.

Existing alumnos created manually are unaffected: they retain their legajo and have `canvasId = null`.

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

## API Endpoint

**`POST /api/alumnos/canvas-sync`**

Auth: ADMIN only.

### Logic

1. Validate env vars are present; return 503 if not.
2. Fetch `GET /api/v1/courses/:courseId/students` from Canvas with Bearer token. Return 502 on network or auth error.
3. For each Canvas student (fields used: `id`, `name`, `login_id`):
   - `upsert` on `canvasId`: update `nombre` and `email` if exists, create with `legajo: null` if new.
   - Track the set of `canvasId`s seen.
4. Find all alumnos where `canvasId IS NOT NULL` and `canvasId NOT IN <seen set>` → set `activo = false`.
5. Alumnos with `canvasId = null` (manually created) are never touched.

### Response

```json
{
  "creados": 3,
  "actualizados": 25,
  "desactivados": 1,
  "errores": ["Error al procesar canvas_id 99: ..."]
}
```

Individual per-student errors are collected in `errores[]` without aborting the sync.

## UI Changes

### `src/app/(dashboard)/admin/alumnos/page.tsx`

Add `where: { activo: true }` to the Prisma query so deactivated alumnos are hidden from the list.

### `src/components/admin/GestionAlumnos.tsx`

Add a **"Sincronizar con Canvas"** button in the action bar alongside the existing "Nuevo alumno" and "Importar CSV" buttons.

Button states:
- Default: "Sincronizar con Canvas"
- Loading: "Sincronizando..." (disabled)
- Success: shows inline message `"Sync completado: X creados, Y actualizados, Z desactivados"`
- Error: shows error message; if `errores[]` is non-empty, lists them below

On successful sync, the alumnos list is reloaded automatically.

## What Is Not Changed

- Manually created alumnos (no `canvasId`) are never deactivated by sync.
- The CSV import flow is unchanged.
- No scheduled/automatic sync — this is always admin-triggered.
- No legajo auto-mapping from Canvas fields.
