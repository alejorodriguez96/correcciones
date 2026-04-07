import { prisma } from '@/lib/prisma'
import { GestionRevisores } from '@/components/admin/GestionRevisores'

export default async function AdminRevisoresPage() {
  const [semanas, docentes] = await Promise.all([
    prisma.semanaRevision.findMany({
      include: { revisor: { select: { nombre: true } } },
      orderBy: { semana: 'desc' },
      take: 20,
    }),
    prisma.usuario.findMany({
      where: { activo: true },
      select: { id: true, nombre: true },
      orderBy: { nombre: 'asc' },
    }),
  ])

  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-900 mb-6">Revisores de semana</h1>
      <GestionRevisores
        semanas={semanas.map((s) => ({
          id: s.id,
          semana: s.semana,
          revisor: s.revisor,
        }))}
        docentes={docentes}
      />
    </div>
  )
}
