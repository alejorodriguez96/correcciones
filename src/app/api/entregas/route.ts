import { NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function GET(request: Request) {
  const session = await auth()
  if (!session) return NextResponse.json({ error: 'No autorizado' }, { status: 403 })

  const { searchParams } = new URL(request.url)
  const semana = searchParams.get('semana')
  const tpId = searchParams.get('tpId')
  const alumnoId = searchParams.get('alumnoId')

  const entregas = await prisma.entrega.findMany({
    where: {
      ...(alumnoId ? { alumnoId } : {}),
      ...(tpId ? { tpId } : {}),
    },
    include: {
      alumno: true,
      tp: true,
      asignaciones: {
        where: {
          archivada: false,
          ...(semana ? { semana: new Date(semana) } : {}),
        },
        include: {
          correcciones: {
            orderBy: { creadaEn: 'desc' },
            take: 1,
          },
          docente: { select: { id: true, nombre: true } },
        },
      },
    },
    orderBy: { fechaEntrega: 'desc' },
  })

  return NextResponse.json(entregas)
}

export async function POST(request: Request) {
  const session = await auth()
  if (!session || session.user.rol !== 'ADMIN') {
    return NextResponse.json({ error: 'No autorizado' }, { status: 403 })
  }

  const body = await request.json()
  const { alumnoId, tpId, urlMr } = body

  if (!alumnoId || !tpId || !urlMr) {
    return NextResponse.json({ error: 'Faltan campos requeridos' }, { status: 400 })
  }

  const entrega = await prisma.entrega.create({
    data: { alumnoId, tpId, urlMr },
    include: { alumno: true, tp: true },
  })

  return NextResponse.json(entrega, { status: 201 })
}
