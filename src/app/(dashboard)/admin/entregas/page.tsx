import { prisma } from '@/lib/prisma'
import { GestionEntregas } from '@/components/admin/GestionEntregas'

export default async function AdminEntregasPage() {
  const [entregas, alumnos, tps] = await Promise.all([
    prisma.entrega.findMany({
      include: {
        alumno: { select: { nombre: true, legajo: true } },
        tp: { select: { titulo: true } },
      },
      orderBy: { fechaEntrega: 'desc' },
      take: 200,
    }),
    prisma.alumno.findMany({
      select: { id: true, nombre: true, legajo: true },
      orderBy: { nombre: 'asc' },
    }),
    prisma.tP.findMany({
      select: { id: true, titulo: true },
      orderBy: { semana: 'desc' },
    }),
  ])

  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-900 mb-6">Gestión de entregas</h1>
      <GestionEntregas
        entregas={entregas.map((e) => ({
          id: e.id,
          urlMR: e.urlMr,
          estado: e.estado,
          creadaEn: e.fechaEntrega,
          alumno: e.alumno,
          tp: e.tp,
        }))}
        alumnos={alumnos}
        tps={tps}
      />
    </div>
  )
}
