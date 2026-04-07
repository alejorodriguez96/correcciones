import { prisma } from '@/lib/prisma'
import { GestionTPs } from '@/components/admin/GestionTPs'

export default async function AdminTPsPage() {
  const tps = await prisma.tP.findMany({
    select: {
      id: true,
      titulo: true,
      descripcion: true,
      semana: true,
      tipoEvaluacion: true,
      notaMaxima: true,
      activo: true,
      rubrica: { select: { id: true } },
    },
    orderBy: { semana: 'desc' },
  })

  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-900 mb-6">Gestión de TPs</h1>
      <GestionTPs
        tps={tps.map(({ rubrica, notaMaxima, ...t }) => ({
          ...t,
          notaMaxima: notaMaxima ? Number(notaMaxima) : null,
          rubricaId: rubrica?.id ?? null,
        }))}
      />
    </div>
  )
}
