import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { redirect } from 'next/navigation'
import { TablaRevision } from '@/components/revision/TablaRevision'

function getLunesDeSemana(): Date {
  const d = new Date()
  const dia = d.getDay()
  const diff = d.getDate() - dia + (dia === 0 ? -6 : 1)
  d.setDate(diff)
  d.setHours(0, 0, 0, 0)
  return d
}

export default async function RevisionPage() {
  const session = await auth()
  if (!session) redirect('/login')

  const semana = getLunesDeSemana()

  const semanaRevision = await prisma.semanaRevision.findUnique({
    where: { semana },
  })

  const esRevisor = semanaRevision?.revisorId === session.user.id
  const esAdmin = session.user.rol === 'ADMIN'

  if (!esRevisor && !esAdmin) {
    return (
      <div className="text-center py-12">
        <h1 className="text-2xl font-bold text-slate-900 mb-2">Tablero de revisión</h1>
        <p className="text-slate-500">No sos el revisor de la semana actual.</p>
      </div>
    )
  }

  const [pendientes, totalSemana, aprobadasSemana] = await Promise.all([
    prisma.correccion.findMany({
      where: { estado: 'PENDIENTE_REVISION', asignacion: { semana, archivada: false } },
      include: {
        asignacion: {
          include: {
            entrega: { include: { alumno: true, tp: true } },
            docente: { select: { id: true, nombre: true } },
          },
        },
      },
      orderBy: { actualizadaEn: 'asc' },
    }),
    prisma.correccion.count({ where: { asignacion: { semana, archivada: false } } }),
    prisma.correccion.count({
      where: { estado: 'APROBADA', asignacion: { semana, archivada: false } },
    }),
  ])

  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-900 mb-2">Tablero de revisión</h1>
      <p className="text-slate-500 text-sm mb-6">
        Semana del{' '}
        {semana.toLocaleDateString('es-AR', { day: 'numeric', month: 'long', year: 'numeric' })}
      </p>
      <TablaRevision
        correcciones={pendientes.map((c) => ({
          id: c.id,
          notaSugerida: c.notaSugerida ? Number(c.notaSugerida) : null,
          asignacion: {
            entrega: {
              alumno: {
                nombre: c.asignacion.entrega.alumno.nombre,
                legajo: c.asignacion.entrega.alumno.legajo,
              },
              tp: { titulo: c.asignacion.entrega.tp.titulo },
            },
            docente: { nombre: c.asignacion.docente.nombre },
          },
        }))}
        total={totalSemana}
        aprobadas={aprobadasSemana}
      />
    </div>
  )
}
