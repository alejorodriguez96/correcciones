import { NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function GET(request: Request) {
  const session = await auth()
  if (!session || session.user.rol !== 'ADMIN') {
    return NextResponse.json({ error: 'No autorizado' }, { status: 403 })
  }

  const { searchParams } = new URL(request.url)
  const semana = searchParams.get('semana')

  const asignaciones = await prisma.asignacion.findMany({
    where: {
      archivada: false,
      ...(semana ? { semana: new Date(semana) } : {}),
    },
    include: {
      entrega: { include: { alumno: true, tp: true } },
      docente: { select: { id: true, nombre: true } },
    },
    orderBy: { asignadoEn: 'desc' },
  })

  return NextResponse.json(asignaciones)
}

export async function POST(request: Request) {
  const session = await auth()
  if (!session || session.user.rol !== 'ADMIN') {
    return NextResponse.json({ error: 'No autorizado' }, { status: 403 })
  }

  const body = await request.json()
  const { entregaId, docenteId, semana } = body

  if (!entregaId || !docenteId || !semana) {
    return NextResponse.json({ error: 'Faltan campos requeridos' }, { status: 400 })
  }

  const semanaDate = new Date(semana)

  // Archivar asignación anterior de la misma entrega en la misma semana (si existe)
  await prisma.asignacion.updateMany({
    where: { entregaId, semana: semanaDate, archivada: false },
    data: { archivada: true },
  })

  const asignacion = await prisma.asignacion.create({
    data: { entregaId, docenteId, semana: semanaDate },
    include: {
      entrega: { include: { alumno: true, tp: true } },
      docente: { select: { id: true, nombre: true } },
    },
  })

  return NextResponse.json(asignacion, { status: 201 })
}
