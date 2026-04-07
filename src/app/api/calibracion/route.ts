import { NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function GET(request: Request) {
  const session = await auth()
  if (!session) return NextResponse.json({ error: 'No autorizado' }, { status: 403 })

  const { searchParams } = new URL(request.url)
  const itemRubricaId = searchParams.get('itemRubricaId')
  const tpId = searchParams.get('tpId')

  if (!itemRubricaId || !tpId) {
    return NextResponse.json({ error: 'Parámetros requeridos: itemRubricaId, tpId' }, { status: 400 })
  }

  const itemsAprobados = await prisma.itemCorreccion.findMany({
    where: {
      itemRubricaId,
      puntaje: { not: null },
      correccion: {
        estado: 'APROBADA',
        asignacion: { entrega: { tpId }, archivada: false },
      },
    },
    include: {
      correccion: {
        include: {
          asignacion: {
            include: {
              entrega: { include: { alumno: { select: { nombre: true } } } },
              docente: { select: { nombre: true } },
            },
          },
        },
      },
    },
    orderBy: { correccion: { aprobadaEn: 'desc' } },
    take: 5,
  })

  const puntajes = itemsAprobados
    .map((i) => (i.puntaje ? Number(i.puntaje) : null))
    .filter((p): p is number => p !== null)

  const promedio =
    puntajes.length > 0
      ? Math.round((puntajes.reduce((a, b) => a + b, 0) / puntajes.length) * 100) / 100
      : null

  return NextResponse.json({
    historial: itemsAprobados.map((i) => ({
      puntaje: i.puntaje ? Number(i.puntaje) : null,
      comentario: i.comentario,
      docente: i.correccion.asignacion.docente.nombre,
      alumno: i.correccion.asignacion.entrega.alumno.nombre,
      aprobadaEn: i.correccion.aprobadaEn,
    })),
    promedio,
    cantidadMuestras: puntajes.length,
  })
}
