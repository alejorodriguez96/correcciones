import { NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import type { EstadoCorreccion } from '@prisma/client'

export async function GET(request: Request) {
  const session = await auth()
  if (!session) return NextResponse.json({ error: 'No autorizado' }, { status: 403 })

  const { searchParams } = new URL(request.url)
  const estado = searchParams.get('estado') as EstadoCorreccion | null
  const semana = searchParams.get('semana')
  const alumnoId = searchParams.get('alumnoId')
  const tpId = searchParams.get('tpId')
  const docenteId = searchParams.get('docenteId')

  const correcciones = await prisma.correccion.findMany({
    where: {
      ...(estado ? { estado } : {}),
      // Para docentes: solo ven propias o aprobadas
      ...(session.user.rol === 'DOCENTE'
        ? {
            OR: [
              { estado: 'APROBADA' },
              { asignacion: { docenteId: session.user.id } },
            ],
          }
        : {}),
      asignacion: {
        archivada: false,
        ...(semana ? { semana: new Date(semana) } : {}),
        ...(docenteId && session.user.rol === 'ADMIN' ? { docenteId } : {}),
        entrega: {
          ...(alumnoId ? { alumnoId } : {}),
          ...(tpId ? { tpId } : {}),
        },
      },
    },
    include: {
      asignacion: {
        include: {
          entrega: { include: { alumno: true, tp: true } },
          docente: { select: { id: true, nombre: true } },
        },
      },
      aprobadaPor: { select: { id: true, nombre: true } },
    },
    orderBy: { actualizadaEn: 'desc' },
    take: 200,
  })

  return NextResponse.json(correcciones)
}
