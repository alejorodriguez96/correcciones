import { prisma } from '@/lib/prisma'
import { MetricasDashboard } from '@/components/admin/MetricasDashboard'

function getLunesDeSemana(): Date {
  const d = new Date()
  const dia = d.getDay()
  const diff = d.getDate() - dia + (dia === 0 ? -6 : 1)
  d.setDate(diff)
  d.setHours(0, 0, 0, 0)
  return d
}

export default async function AdminPage() {
  const semana = getLunesDeSemana()

  const [tps, semanasRevision, metricasSemana] = await Promise.all([
    prisma.tP.findMany({
      select: { id: true, titulo: true },
      orderBy: { semana: 'desc' },
    }),
    prisma.semanaRevision.findMany({
      select: { semana: true },
      orderBy: { semana: 'desc' },
      take: 10,
    }),
    Promise.all([
      prisma.asignacion.count({ where: { semana, archivada: false } }),
      prisma.correccion.count({
        where: { estado: 'APROBADA', asignacion: { semana, archivada: false } },
      }),
      prisma.correccion.count({
        where: { estado: 'PENDIENTE_REVISION', asignacion: { semana, archivada: false } },
      }),
      prisma.correccion.count({
        where: { estado: 'REQUIERE_CAMBIOS', asignacion: { semana, archivada: false } },
      }),
    ]),
  ])

  const [asignaciones, aprobadas, enRevision, requierenCambios] = metricasSemana

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 mb-6">Panel de administración</h1>

        {/* Métricas de la semana actual */}
        <h2 className="text-lg font-semibold text-slate-700 mb-3">Esta semana</h2>
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {[
            { label: 'Asignaciones', valor: asignaciones },
            { label: 'Aprobadas', valor: aprobadas },
            { label: 'En revisión', valor: enRevision },
            { label: 'Requieren cambios', valor: requierenCambios },
          ].map((m) => (
            <div key={m.label} className="bg-white border rounded-lg p-4">
              <p className="text-sm text-slate-500">{m.label}</p>
              <p className="text-3xl font-bold text-slate-900 mt-1">{m.valor}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Dashboard de métricas históricas */}
      <div>
        <h2 className="text-lg font-semibold text-slate-700 mb-3">Métricas históricas</h2>
        <MetricasDashboard
          tps={tps}
          semanas={semanasRevision.map((s) => s.semana)}
        />
      </div>
    </div>
  )
}
