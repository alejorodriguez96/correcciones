import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { redirect } from 'next/navigation'
import { FiltrosHistorial } from '@/components/correcciones/FiltrosHistorial'
import type { EstadoCorreccion } from '@prisma/client'

export default async function HistorialPage({
  searchParams,
}: {
  searchParams: {
    alumnoId?: string
    tpId?: string
    docenteId?: string
    estado?: string
    semana?: string
  }
}) {
  const session = await auth()
  if (!session) redirect('/login')

  const [alumnos, tps, docentes] = await Promise.all([
    prisma.alumno.findMany({
      orderBy: { nombre: 'asc' },
      select: { id: true, nombre: true, legajo: true },
    }),
    prisma.tP.findMany({
      orderBy: { semana: 'desc' },
      select: { id: true, titulo: true },
    }),
    session.user.rol === 'ADMIN'
      ? prisma.usuario.findMany({
          orderBy: { nombre: 'asc' },
          select: { id: true, nombre: true },
        })
      : Promise.resolve([]),
  ])

  const estado = searchParams.estado as EstadoCorreccion | undefined

  const correcciones = await prisma.correccion.findMany({
    where: {
      ...(estado ? { estado } : {}),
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
        ...(searchParams.semana ? { semana: new Date(searchParams.semana) } : {}),
        ...(searchParams.docenteId && session.user.rol === 'ADMIN'
          ? { docenteId: searchParams.docenteId }
          : {}),
        entrega: {
          ...(searchParams.alumnoId ? { alumnoId: searchParams.alumnoId } : {}),
          ...(searchParams.tpId ? { tpId: searchParams.tpId } : {}),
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
      aprobadaPor: { select: { nombre: true } },
    },
    orderBy: { actualizadaEn: 'desc' },
    take: 200,
  })

  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-900 mb-6">
        Historial de correcciones
      </h1>
      <FiltrosHistorial
        alumnos={alumnos}
        tps={tps}
        docentes={docentes}
        esAdmin={session.user.rol === 'ADMIN'}
        filtrosActivos={searchParams}
        correcciones={correcciones.map((c) => ({
          id: c.id,
          estado: c.estado,
          notaSugerida: c.notaSugerida ? Number(c.notaSugerida) : null,
          actualizadaEn: c.actualizadaEn,
          alumno: c.asignacion.entrega.alumno,
          tp: c.asignacion.entrega.tp,
          docente: c.asignacion.docente,
          aprobadaPor: c.aprobadaPor,
        }))}
      />
    </div>
  )
}
