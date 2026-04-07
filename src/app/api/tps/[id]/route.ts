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
  const { titulo, descripcion, semana, tipoEvaluacion, notaMaxima, activo } = body

  const tp = await prisma.tP.update({
    where: { id: params.id },
    data: {
      titulo,
      descripcion,
      semana: semana ? new Date(semana) : undefined,
      tipoEvaluacion,
      notaMaxima: notaMaxima !== undefined ? (notaMaxima ? Number(notaMaxima) : null) : undefined,
      activo,
    },
    include: { rubrica: { include: { items: { orderBy: { orden: 'asc' } } } } },
  })

  return NextResponse.json(tp)
}
