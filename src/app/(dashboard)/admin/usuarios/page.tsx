import { prisma } from '@/lib/prisma'
import { GestionUsuarios } from '@/components/admin/GestionUsuarios'

export default async function AdminUsuariosPage() {
  const usuarios = await prisma.usuario.findMany({
    select: { id: true, nombre: true, email: true, rol: true, activo: true },
    orderBy: { nombre: 'asc' },
  })

  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-900 mb-6">Gestión de usuarios</h1>
      <GestionUsuarios usuarios={usuarios} />
    </div>
  )
}
