# Diseño: Rúbricas numéricas con nota calculada y nota sugerida

**Fecha:** 2026-04-07  
**Estado:** Aprobado

## Contexto

Las rúbricas actualmente soportan ítems NUMERICO y CUALITATIVO con un modelo de pesos y puntaje máximo. El flujo real de corrección es más simple: cada ítem tiene un valor fijo (positivo o negativo), el corrector puede ajustar ese valor libremente, y la nota final es la suma de los valores asignados.

## Cambios de schema (Enfoque 1: rewrite limpio)

### `ItemRubrica`

**Campos eliminados:** `tipo`, `peso`, `opcionesCualitativas`, `puntajeMaximo`  
**Campo agregado:** `valor: Decimal @db.Decimal(5, 2)` — valor de referencia del ítem, puede ser positivo, 0 o negativo.  
**Campos que permanecen:** `id`, `rubricaId`, `titulo`, `descripcion`, `orden`

Ejemplo de uso típico:
- "Todas las pruebas pasaron" → `valor: 10`
- "Sin documentación" → `valor: -2`
- "Tests parciales" → `valor: -3`

### `ItemCorreccion`

**Campo eliminado:** `valorCualitativo`  
**`puntaje`** — ya no tiene restricción de mínimo 0 en la aplicación; puede ser negativo.  
**Campos que permanecen:** `id`, `correccionId`, `itemRubricaId`, `puntaje`, `comentario`

El corrector ingresa el valor que considere apropiado. La descripción del ítem en la rúbrica sirve de guía con los valores sugeridos.

### `Correccion`

**Campo eliminado:** `notaFinal`  
**Campos agregados:**
- `notaCalculada: Decimal? @db.Decimal(5, 2)` — suma de todos los `puntaje` ingresados, con mínimo 0.
- `notaSugerida: Decimal? @db.Decimal(5, 2)` — nota ingresada por el corrector; es la nota que importa.

### `TP`

**Campo eliminado:** `tipoEvaluacion`

### Enums eliminados

- `TipoItem` (era `NUMERICO | CUALITATIVO`)
- `TipoEvaluacion` (era `NUMERICA | CUALITATIVA | MIXTA`)

## Lógica de cálculo

`src/lib/calculos.ts` — reemplazar `calcularNotaFinal` por `calcularNotaCalculada`:

```
notaCalculada = Math.max(0, Σ puntajes ingresados)
```

- Ítems sin puntaje (null) no contribuyen a la suma.
- Retorna `null` si no hay ningún puntaje ingresado.

Validación de `notaSugerida` en el backend:
- Mínimo: `0`
- Máximo: `tp.notaMaxima ?? 10`

Ambos valores se persisten al guardar la corrección. Son opcionales mientras el estado es `BORRADOR`.

## Cambios de UI

### `EditorRubrica` (admin)

- Formulario de nuevo ítem: reemplazar campos tipo/peso/puntajeMaximo/opciones por un único campo `valor` (number, sin restricción de mínimo, puede ser negativo). Placeholder: "Ej: 10, -2, 0".
- Lista de ítems: muestra `titulo · valor X` en lugar de `tipo · peso · máx`.

### `ItemRubricaForm` (corrector)

- Eliminar lógica NUMERICO/CUALITATIVO.
- Input numérico para `puntaje`, sin min/max, step 1.
- Mostrar el valor de referencia del ítem como hint: "Valor sugerido: +10".

### `FormularioCorreccion`

- La sección de nota se divide en dos partes:
  1. **Nota calculada** (readonly): suma de puntajes, mínimo 0. Muestra "—" si no hay puntajes.
  2. **Nota sugerida** (editable): input numérico entre 0 y `notaMaxima ?? 10`. Texto aclaratorio: "La nota sugerida es la que importa".

## Cambios de API

### `PUT /api/rubricas/[id]/items`

Body: acepta `valor` en lugar de `tipo / peso / puntajeMaximo / opcionesCualitativas`.

### `PUT /api/correcciones/[id]`

- Body agrega `notaSugerida` (opcional).
- Backend calcula `notaCalculada = Math.max(0, Σ puntajes)` y persiste ambos.
- Frontend ya no necesita enviar `tipo / peso / puntajeMaximo` por ítem.

### `GET /api/correcciones/[id]` y endpoints relacionados

- Devuelve `notaCalculada` y `notaSugerida` en lugar de `notaFinal`.

### `GET /api/rubricas/[id]`

- Devuelve `valor` en los ítems en lugar de `tipo / peso / puntajeMaximo / opcionesCualitativas`.

## Notas adicionales

### Exportación CSV (`exportar/notas/route.ts`)
Actualmente exporta `c.notaFinal`. Debe pasar a exportar `c.notaSugerida` (es la nota que importa). La columna CSV se renombra de "Nota Final" a "Nota Sugerida".

### Markdown para GitLab (`src/lib/markdown.ts` + `TextoMarkdown.tsx`)
Ambos archivos usan `notaFinal`, `tipoEvaluacion`, `tipo` (NUMERICO/CUALITATIVO) y `puntajeMaximo`. Deben actualizarse al nuevo modelo:
- Cada ítem en el markdown muestra: `titulo: puntaje` (solo el valor ingresado por el corrector, sin `/max`)
- La nota al final muestra `notaSugerida` si está presente, o `notaCalculada` como fallback
- `tipoEvaluacion` y `tipo` desaparecen del tipo `EntradaMarkdown`

### Cálculo con puntajes parciales
`notaCalculada` suma solo los ítems que tienen `puntaje !== null`. Si ningún ítem tiene puntaje, retorna `null`.

## Archivos afectados

- `prisma/schema.prisma` — schema + nueva migración
- `src/lib/calculos.ts` — nueva función de cálculo
- `src/lib/markdown.ts` — adaptar al nuevo modelo de ítems
- `src/app/api/rubricas/[id]/items/route.ts`
- `src/app/api/rubricas/[id]/route.ts`
- `src/app/api/rubricas/[id]/items/[itemId]/route.ts`
- `src/app/api/correcciones/[id]/route.ts`
- `src/app/api/exportar/notas/route.ts` — cambiar `notaFinal` → `notaSugerida`
- `src/components/admin/EditorRubrica.tsx`
- `src/components/correcciones/ItemRubricaForm.tsx`
- `src/components/correcciones/FormularioCorreccion.tsx`
- `src/components/correcciones/TextoMarkdown.tsx`
- `src/app/(dashboard)/correccion/[id]/page.tsx`
- `tests/` — actualizar tests afectados
