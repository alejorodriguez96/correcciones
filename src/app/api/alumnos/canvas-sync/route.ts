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
