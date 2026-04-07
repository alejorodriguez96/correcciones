# Plataforma de Correcciones — Diseño

> Extraído del documento de especificación `especificacion_plataforma_correcciones.docx` v1.0, Abril 2026.

## Objetivo

Reemplazar el flujo de corrección basado en correos electrónicos por un sistema centralizado, trazable y colaborativo para el equipo docente universitario.

## Roles

| Rol | Descripción |
|-----|-------------|
| Docente | Corrige TPs asignados. Ve sus entregas, redacta correcciones, envía a revisión. |
| Revisor de semana | Todo lo del Docente + aprueba/rechaza correcciones. Rol rotativo semanal. |
| Administrador | Configura el sistema: TPs, rúbricas, alumnos, asignaciones, revisores. |

## Modelo de Datos

### Usuario
`id (UUID) | nombre | email | password_hash | rol (docente|admin) | activo | creado_en`

### Trabajo Práctico (TP)
`id | titulo | descripcion | semana (date) | tipo_evaluacion (numerica|cualitativa|mixta) | nota_maxima | rubrica_id | activo | creado_en`

### Rúbrica
`id | nombre | descripcion | creada_en`

### ÍtemRúbrica
`id | rubrica_id | titulo | descripcion | tipo (numerico|cualitativo) | peso | opciones_cualitativas (string[]) | puntaje_maximo | orden`

### Alumno
`id | nombre | legajo | email | activo`

### Entrega
`id | alumno_id | tp_id | url_mr | fecha_entrega | estado (pendiente|en_correccion|corregida|aprobada) | notas_internas`

### Asignación
`id | entrega_id | docente_id | semana (date) | asignado_en`

### Corrección
`id | asignacion_id | estado (borrador|pendiente_revision|aprobada|requiere_cambios) | comentario_general | nota_final | aprobada_por | aprobada_en | creada_en | actualizada_en`

### ÍtemCorrección
`id | correccion_id | item_rubrica_id | puntaje | valor_cualitativo | comentario`

### SemanaRevisión
`id | semana (date) | revisor_id | asignado_en`

## Flujos

### Flujo de corrección semanal
1. Admin carga entregas y define asignaciones docente-alumno.
2. Docente ve su lista de entregas ("Mi semana") con estado `pendiente`.
3. Docente abre entrega → formulario con rúbrica del TP.
4. Docente completa ítems + comentario general → guarda borrador o envía a revisión.
5. Sistema calcula nota final automáticamente (solo lectura).
6. Revisor ve tablero → aprueba o pide cambios.
7. Si requiere cambios: Docente edita y reenvía.
8. Corrección aprobada → sellada (revisor + timestamp). No reversible.
9. Docente puede copiar texto Markdown para pegar en MR de GitLab.

### Flujo de administración
- Crear TPs con rúbricas antes del inicio de semana.
- Cargar alumnos (formulario o CSV).
- Cargar entregas (formulario o CSV: legajo, tp_id, url_mr).
- Definir asignaciones docente-alumno.
- Designar revisor de semana.

### Flujo de calibración (Fase 2)
- Panel lateral en el formulario de corrección.
- Muestra últimas correcciones del mismo ítem en el mismo TP (solo aprobadas).
- Promedio histórico del ítem.
- Alerta visual suave (no bloqueante) si la nota se desvía más de un umbral configurable.

## Estados de Corrección

```
(no existe) → borrador     [Docente, al abrir formulario por primera vez]
borrador → pendiente_revision  [Docente, al enviar a revisión]
pendiente_revision → aprobada  [Revisor, al aprobar]
pendiente_revision → requiere_cambios  [Revisor, al pedir cambios]
requiere_cambios → pendiente_revision  [Docente, al reenviar]
aprobada → aprobada  [Estado final. Solo Admin puede intervenir]
```

## Cálculo de Nota Final

- **Cualitativa:** no hay nota numérica. Resultado = valor cualitativo general.
- **Numérica:** `nota_final = Σ (puntaje_item / puntaje_maximo_item × peso_item) × nota_maxima_tp`
- **Mixta:** nota numérica de ítems numéricos + ítems cualitativos presentados aparte.
- Siempre calculada en tiempo real, no editable directamente.

## Stack Tecnológico

| Capa | Tecnología |
|------|-----------|
| Frontend + Backend | Next.js 14 (App Router) |
| Base de datos | PostgreSQL |
| ORM | Prisma |
| Autenticación | NextAuth.js (credentials provider) |
| Estilos | Tailwind CSS + shadcn/ui |
| Testing | Vitest + React Testing Library |
| Deploy | Railway / Render / VPS |

## Fases de Implementación

### Fase 1 — Core (semanas 1–4)
Auth, ABM de entidades, formulario de corrección, estados, tablero de revisión, exportación Markdown.

### Fase 2 — Calibración y experiencia (semanas 5–7)
Panel de calibración, historial, importación CSV, notificaciones internas, comparación side-by-side.

### Fase 3 — Mejoras operativas (semanas 8–10)
Dashboard de métricas, exportación CSV de notas, configuración de umbral, audit log.

## Fuera de Alcance (v1)

- Integración con API de GitLab
- Acceso de alumnos
- Notificaciones por email
- Integración SIU u otros sistemas universitarios
- App móvil nativa
- SSO/SAML/OAuth
- Editor de código inline
