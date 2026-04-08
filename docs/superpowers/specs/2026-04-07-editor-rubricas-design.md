# Editor de Rúbricas — Diseño

**Fecha:** 2026-04-07  
**Alcance:** UI embebida en la página de administración de TPs para crear y modificar los ítems de una rúbrica.

---

## Contexto

El modelo de datos ya incluye `Rubrica` e `ItemRubrica`. Cada TP tiene una rúbrica opcional (`rubricaId`). La ruta `/api/rubricas/[id]/items` (PUT) ya existe. Falta la UI y las rutas de lectura/eliminación.

Las rúbricas no son entidades independientes gestionables por sí mismas: se editan siempre en contexto del TP al que pertenecen.

---

## Decisiones de diseño

- **Acceso:** botón "Editar rúbrica" en cada fila de la tabla de TPs. Abre un `Dialog`.
- **Editor:** lista de ítems existentes (con botón Eliminar por ítem) + formulario de nuevo ítem siempre visible al pie.
- **Guardado:** los cambios se acumulan en estado local; un botón "Guardar" al pie llama `PUT /api/rubricas/[id]/items` con la lista completa.
- **Peso:** campo libre, sin validación de suma = 100%. El comportamiento de la rúbrica puede cambiar en el futuro.

---

## API

### Nueva: `GET /api/rubricas/[id]/route.ts`

Devuelve la rúbrica con sus ítems ordenados por `orden`. Solo ADMIN.

```json
{
  "id": "...",
  "nombre": "Rúbrica de TP 1",
  "descripcion": null,
  "items": [
    {
      "id": "...",
      "titulo": "Manejo de errores",
      "descripcion": null,
      "tipo": "NUMERICO",
      "peso": 0.4,
      "puntajeMaximo": 10,
      "opcionesCualitativas": [],
      "orden": 0
    }
  ]
}
```

### Nueva: `DELETE /api/rubricas/[id]/items/[itemId]/route.ts`

Elimina un ítem individual. Solo ADMIN. Devuelve `204 No Content`.

### Existente: `PUT /api/rubricas/[id]/items/route.ts`

Reemplaza todos los ítems de la rúbrica. Se usa para guardar el estado completo del editor.

### No se implementa: `POST /api/rubricas`

No es necesaria en este alcance ya que las rúbricas se crean automáticamente al crear un TP.

---

## Componentes

### `src/app/(dashboard)/admin/tps/page.tsx` — cambio menor

Agregar `rubrica: { select: { id: true } }` en la query de Prisma para que cada TP exponga el ID de su rúbrica.

### `src/components/admin/GestionTPs.tsx` — cambio menor

- Agregar columna "Rúbrica" a la tabla.
- Por cada TP con `rubrica.id`, mostrar botón "Editar rúbrica".
- Estado `rubricaAbierta: string | null` para el ID de rúbrica actualmente abierta en el modal.
- Renderizar `<Dialog>` con `<EditorRubrica rubricaId={rubricaAbierta} />` cuando hay un ID activo.

### `src/components/admin/EditorRubrica.tsx` — nuevo

Componente cliente. Props: `rubricaId: string`.

**Estado interno:**
- `items: ItemRubrica[]` — lista actual de ítems (cargada desde la API, modificada localmente).
- `cargando: boolean` — mientras hace el GET inicial.
- `guardando: boolean` — mientras hace el PUT.
- `error: string` — error de red/API.
- Campos del formulario de nuevo ítem: `titulo`, `tipo`, `peso`, `puntajeMaximo`, `opcionesCualitativas`, `descripcion`.

**Comportamiento:**
1. Al montar: `GET /api/rubricas/[rubricaId]` → poblar `items`.
2. Eliminar ítem: `DELETE /api/rubricas/[rubricaId]/items/[itemId]` → si OK, remover del estado local; si falla, revertir y mostrar error.
3. Agregar ítem (formulario): validar campos mínimos (título no vacío, tipo seleccionado), agregar al estado local con `orden = items.length`. No llama a la API todavía.
4. Guardar: `PUT /api/rubricas/[rubricaId]/items` con la lista completa → si OK, cerrar modal; si falla, mantener modal abierto y mostrar error.

**Formulario de nuevo ítem — campos:**

| Campo | Tipo | Condición |
|---|---|---|
| Título | `<Input>` | siempre, requerido |
| Tipo | `<select>` NUMÉRICO / CUALITATIVO | siempre |
| Peso | `<Input type="number">` | siempre (libre, ej. 0.4) |
| Puntaje máximo | `<Input type="number">` | solo si tipo = NUMÉRICO |
| Opciones | lista de tags con Enter para agregar | solo si tipo = CUALITATIVO |
| Descripción | `<Textarea>` | siempre, opcional |

---

## Flujo de datos

```
page.tsx (server)
  └─ prisma.tP.findMany({ include: { rubrica: { select: { id: true } } } })
       └─ GestionTPs (client)
            └─ [click "Editar rúbrica"]
                 └─ Dialog
                      └─ EditorRubrica
                           ├─ GET /api/rubricas/[id]      → cargar ítems
                           ├─ DELETE /api/rubricas/[id]/items/[itemId]  → eliminar ítem
                           └─ PUT /api/rubricas/[id]/items              → guardar todo
```

---

## Manejo de errores

| Situación | Comportamiento |
|---|---|
| GET falla al abrir modal | Mensaje "No se pudo cargar la rúbrica" dentro del modal, sin spinner infinito |
| DELETE falla | Rollback local (el ítem vuelve a la lista), error inline breve |
| PUT falla | Modal permanece abierto, error inline, usuario puede reintentar |
| TP sin rúbrica | Botón "Editar rúbrica" no se muestra en esa fila |

---

## Archivos a crear/modificar

| Acción | Archivo |
|---|---|
| Modificar | `src/app/(dashboard)/admin/tps/page.tsx` |
| Modificar | `src/components/admin/GestionTPs.tsx` |
| Crear | `src/app/api/rubricas/[id]/route.ts` |
| Crear | `src/app/api/rubricas/[id]/items/[itemId]/route.ts` |
| Crear | `src/components/admin/EditorRubrica.tsx` |
