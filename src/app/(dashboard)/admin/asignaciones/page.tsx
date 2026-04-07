import { prisma } from '@/lib/prisma'
import { GestionAsignaciones } from '@/components/admin/GestionAsignaciones'

export default async function AdminAsignacionesPage() {
  const [asignaciones, docentes, entregas] = await Promise.all([
    prisma.asignacion.findMany({
      include: {
        docente: { select: { nombre: true } },
        entrega: {
          include: {
            alumno: { select: { nombre: true, legajo: true } },
            tp: { select: { titulo: true } },
          },
        },
      },
      orderBy: { semana: 'desc' },
      take: 200,
    }),
    prisma.usuario.findMany({
      where: { activo: true },
      select: { id: true, nombre: true },
      orderBy: { nombre: 'asc' },
    }),
    prisma.entrega.findMany({
      include: {
        alumno: { select: { nombre: true, legajo: true } },
        tp: { select: { titulo: true } },
      },
      orderBy: { fechaEntrega: 'desc' },
    }),
  ])

  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-900 mb-6">Gestión de asignaciones</h1>
      <GestionAsignaciones
        asignaciones={asignaciones.map((a) => ({
          id: a.id,
          semana: a.semana,
          archivada: a.archivada,
          docente: a.docente,
          entrega: {
            alumno: a.entrega.alumno,
            tp: a.entrega.tp,
          },
        }))}
        docentes={docentes}
        entregas={entregas.map((e) => ({
          id: e.id,
          alumno: e.alumno,
          tp: e.tp,
        }))}
      />
    </div>
  )
}
