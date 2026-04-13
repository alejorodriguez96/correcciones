import { NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { fetchCanvasStudents, CanvasStudent } from '@/lib/canvas'

export async function POST() {
  const session = await auth()
  if (!session || session.user.rol !== 'ADMIN') {
    return NextResponse.json({ error: 'No autorizado' }, { status: 403 })
  }

  if (!process.env.CANVAS_API_URL || !(process.env.CANVAS_API_TOKEN ?? process.env.CANVAS_API_KEY) || !process.env.CANVAS_COURSE_ID) {
    return NextResponse.json(
      { error: 'Canvas no está configurado. Verificar CANVAS_API_URL, CANVAS_API_KEY y CANVAS_COURSE_ID en el servidor.' },
      { status: 503 }
    )
  }

  let canvasStudents: CanvasStudent[]
  try {
    canvasStudents = await fetchCanvasStudents()
  } catch (e) {
    return NextResponse.json(
      { error: `Error al conectar con Canvas: ${(e as Error).message}` },
      { status: 502 }
    )
  }

  if (canvasStudents.length === 0) {
    return NextResponse.json(
      { error: 'Canvas devolvió 0 alumnos. Sincronización abortada para evitar desactivaciones masivas.' },
      { status: 422 }
    )
  }

  // Single query to find which canvasIds already exist in DB
  const canvasIds = canvasStudents.map((s) => s.canvasId)
  const existingSet = new Set(
    (
      await prisma.alumno.findMany({
        where: { canvasId: { in: canvasIds } },
        select: { canvasId: true },
      })
    ).map((a) => a.canvasId!)
  )

  const seenCanvasIds = new Set<string>()
  let creados = 0
  let actualizados = 0
  const errores: string[] = []
  let desactivados = 0

  await prisma.$transaction(async (tx) => {
    for (const student of canvasStudents) {
      seenCanvasIds.add(student.canvasId)
      try {
        await tx.alumno.upsert({
          where: { canvasId: student.canvasId },
          update: { nombre: student.nombre, email: student.email, activo: true },
          create: {
            nombre: student.nombre,
            email: student.email,
            canvasId: student.canvasId,
            legajo: null,
          },
        })

        if (existingSet.has(student.canvasId)) {
          actualizados++
        } else {
          creados++
        }
      } catch (e) {
        errores.push(`Error procesando canvas_id ${student.canvasId}: ${(e as Error).message}`)
      }
    }

    const { count } = await tx.alumno.updateMany({
      where: {
        canvasId: { not: null },
        NOT: { canvasId: { in: Array.from(seenCanvasIds) } },
        activo: true,
      },
      data: { activo: false },
    })
    desactivados = count
  })

  return NextResponse.json({ creados, actualizados, desactivados, errores })
}
