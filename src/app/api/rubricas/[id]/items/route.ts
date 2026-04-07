import { NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function POST(
  request: Request,
  { params }: { params: { id: string } }
) {
  const session = await auth()
  if (!session || session.user.rol !== 'ADMIN') {
    return NextResponse.json({ error: 'No autorizado' }, { status: 403 })
  }

  const body = await request.json()
  const { titulo, descripcion, tipo, peso, opcionesCualitativas, puntajeMaximo, orden } = body

  const item = await prisma.itemRubrica.create({
    data: {
      rubricaId: params.id,
      titulo,
      descripcion,
      tipo,
      peso: Number(peso),
      opcionesCualitativas: opcionesCualitativas ?? [],
      puntajeMaximo: puntajeMaximo ? Number(puntajeMaximo) : null,
      orden: orden ?? 0,
    },
  })

  return NextResponse.json(item, { status: 201 })
}

export async function PUT(
  request: Request,
  { params }: { params: { id: string } }
) {
  const session = await auth()
  if (!session || session.user.rol !== 'ADMIN') {
    return NextResponse.json({ error: 'No autorizado' }, { status: 403 })
  }

  const body = await request.json()
  const { items } = body as {
    items: Array<{
      titulo: string
      descripcion?: string
      tipo: string
      peso: number
      opcionesCualitativas: string[]
      puntajeMaximo?: number
      orden: number
    }>
  }

  await prisma.$transaction([
    prisma.itemRubrica.deleteMany({ where: { rubricaId: params.id } }),
    prisma.itemRubrica.createMany({
      data: items.map((item) => ({
        rubricaId: params.id,
        titulo: item.titulo,
        descripcion: item.descripcion,
        tipo: item.tipo as 'NUMERICO' | 'CUALITATIVO',
        peso: item.peso,
        opcionesCualitativas: item.opcionesCualitativas,
        puntajeMaximo: item.puntajeMaximo ?? null,
        orden: item.orden,
      })),
    }),
  ])

  const rubrica = await prisma.rubrica.findUnique({
    where: { id: params.id },
    include: { items: { orderBy: { orden: 'asc' } } },
  })

  return NextResponse.json(rubrica)
}
