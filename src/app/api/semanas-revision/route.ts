import { NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function GET(request: Request) {
  const session = await auth()
  if (!session) return NextResponse.json({ error: 'No autorizado' }, { status: 403 })

  const { searchParams } = new URL(request.url)
  const semana = searchParams.get('semana')

  if (semana) {
    const semanaRevision = await prisma.semanaRevision.findUnique({
      where: { semana: new Date(semana) },
      include: { revisor: { select: { id: true, nombre: true } } },
    })
    return NextResponse.json(semanaRevision)
  }

  const semanas = await prisma.semanaRevision.findMany({
    include: { revisor: { select: { id: true, nombre: true } } },
    orderBy: { semana: 'desc' },
    take: 20,
  })
  return NextResponse.json(semanas)
}

export async function POST(request: Request) {
  const session = await auth()
  if (!session || session.user.rol !== 'ADMIN') {
    return NextResponse.json({ error: 'No autorizado' }, { status: 403 })
  }

  const body = await request.json()
  const { semana, revisorId } = body

  if (!semana || !revisorId) {
    return NextResponse.json({ error: 'Faltan campos requeridos' }, { status: 400 })
  }

  const semanaRevision = await prisma.semanaRevision.upsert({
    where: { semana: new Date(semana) },
    update: { revisorId },
    create: { semana: new Date(semana), revisorId },
    include: { revisor: { select: { id: true, nombre: true } } },
  })

  return NextResponse.json(semanaRevision, { status: 201 })
}
