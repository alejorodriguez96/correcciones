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
        tps={tps.map((t) => ({
          ...t,
          notaMaxima: t.notaMaxima ? Number(t.notaMaxima) : null,
          rubricaId: t.rubrica?.id ?? null,
        }))}
      />
    </div>
  )
}
