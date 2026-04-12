import { prisma } from '@/lib/prisma'
import { GestionAlumnos } from '@/components/admin/GestionAlumnos'

export default async function AdminAlumnosPage() {
  const alumnos = await prisma.alumno.findMany({
    where: { activo: true },
    select: { id: true, nombre: true, legajo: true, email: true },
    orderBy: { nombre: 'asc' },
  })

  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-900 mb-6">Gestión de alumnos</h1>
      <GestionAlumnos alumnos={alumnos} />
    </div>
  )
}
