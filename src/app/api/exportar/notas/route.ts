import { NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function GET(request: Request) {
  const session = await auth()
  if (!session || session.user.rol !== 'ADMIN') {
    return NextResponse.json({ error: 'No autorizado' }, { status: 403 })
  }

  const { searchParams } = new URL(request.url)
  const tpId = searchParams.get('tpId')
  const semana = searchParams.get('semana')

  const correcciones = await prisma.correccion.findMany({
    where: {
      estado: 'APROBADA',
      asignacion: {
        archivada: false,
        ...(semana ? { semana: new Date(semana) } : {}),
        ...(tpId ? { entrega: { tpId } } : {}),
      },
    },
    include: {
      asignacion: {
        include: {
          entrega: { include: { alumno: true, tp: true } },
          docente: { select: { nombre: true } },
        },
      },
      aprobadaPor: { select: { nombre: true } },
    },
    orderBy: { aprobadaEn: 'desc' },
  })

  const filas = [
    ['Legajo', 'Alumno', 'TP', 'Semana', 'Nota Sugerida', 'Docente Corrector', 'Aprobada Por', 'Fecha Aprobación'],
    ...correcciones.map((c) => [
      c.asignacion.entrega.alumno.legajo,
      c.asignacion.entrega.alumno.nombre,
      c.asignacion.entrega.tp.titulo,
      new Date(c.asignacion.semana).toLocaleDateString('es-AR'),
      (c.notaSugerida ?? c.notaCalculada) !== null ? Number(c.notaSugerida ?? c.notaCalculada).toString() : '',
      c.asignacion.docente.nombre,
      c.aprobadaPor?.nombre ?? '',
      c.aprobadaEn ? new Date(c.aprobadaEn).toLocaleDateString('es-AR') : '',
    ]),
  ]

  const csv = filas
    .map((fila) => fila.map((celda) => `"${String(celda).replace(/"/g, '""')}"`).join(','))
    .join('\n')

  return new NextResponse(csv, {
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': `attachment; filename="notas_${new Date().toISOString().split('T')[0]}.csv"`,
    },
  })
}
