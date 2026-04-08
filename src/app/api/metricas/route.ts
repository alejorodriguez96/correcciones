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

  const filtroAsignacion = {
    archivada: false,
    ...(semana ? { semana: new Date(semana) } : {}),
    ...(tpId ? { entrega: { tpId } } : {}),
  }

  const correccionesAprobadas = await prisma.correccion.findMany({
    where: {
      estado: 'APROBADA',
      OR: [{ notaSugerida: { not: null } }, { notaCalculada: { not: null } }],
      asignacion: filtroAsignacion,
    },
    select: { notaSugerida: true, notaCalculada: true, creadaEn: true, aprobadaEn: true },
  })

  const notas = correccionesAprobadas.map((c) => Number(c.notaSugerida ?? c.notaCalculada))
  const promedio =
    notas.length > 0 ? notas.reduce((a, b) => a + b, 0) / notas.length : null

  const tiempos = correccionesAprobadas
    .filter((c) => c.aprobadaEn)
    .map((c) => {
      const diff = new Date(c.aprobadaEn!).getTime() - new Date(c.creadaEn).getTime()
      return diff / (1000 * 60 * 60)
    })

  const tiempoPromedio =
    tiempos.length > 0
      ? Math.round(tiempos.reduce((a, b) => a + b, 0) / tiempos.length)
      : null

  const distribucion = {
    'Desaprobado (0-5.9)': notas.filter((n) => n < 6).length,
    'Aprobado (6-6.9)': notas.filter((n) => n >= 6 && n < 7).length,
    'Bien (7-7.9)': notas.filter((n) => n >= 7 && n < 8).length,
    'Muy bien (8-8.9)': notas.filter((n) => n >= 8 && n < 9).length,
    'Excelente (9-10)': notas.filter((n) => n >= 9).length,
  }

  const [totalEntregas, pendientesRevision, requierenCambios] = await Promise.all([
    prisma.asignacion.count({ where: filtroAsignacion }),
    prisma.correccion.count({ where: { estado: 'PENDIENTE_REVISION', asignacion: filtroAsignacion } }),
    prisma.correccion.count({ where: { estado: 'REQUIERE_CAMBIOS', asignacion: filtroAsignacion } }),
  ])

  return NextResponse.json({
    totalEntregas,
    totalAprobadas: correccionesAprobadas.length,
    pendientesRevision,
    requierenCambios,
    tasaAprobacion:
      totalEntregas > 0
        ? Math.round((correccionesAprobadas.length / totalEntregas) * 100)
        : 0,
    notaPromedio: promedio !== null ? Math.round(promedio * 100) / 100 : null,
    tiempoPromedioHoras: tiempoPromedio,
    distribucionNotas: distribucion,
  })
}
