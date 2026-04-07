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
  const { titulo, descripcion, semana, tipoEvaluacion, notaMaxima } = body

  if (!titulo || !semana || !tipoEvaluacion) {
    return NextResponse.json({ error: 'Faltan campos requeridos' }, { status: 400 })
  }

  const tp = await prisma.tP.create({
    data: {
      titulo,
      descripcion,
      semana: new Date(semana),
      tipoEvaluacion,
      notaMaxima: notaMaxima ? Number(notaMaxima) : null,
      rubrica: {
        create: { nombre: `Rúbrica de ${titulo}` },
      },
    },
    include: { rubrica: true },
  })

  return NextResponse.json(tp, { status: 201 })
}
