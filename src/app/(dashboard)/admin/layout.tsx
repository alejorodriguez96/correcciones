import { auth } from '@/lib/auth'
import { redirect } from 'next/navigation'
import Link from 'next/link'

const NAV_ITEMS = [
  { href: '/admin', label: 'Dashboard' },
  { href: '/admin/usuarios', label: 'Usuarios' },
  { href: '/admin/tps', label: 'TPs' },
  { href: '/admin/alumnos', label: 'Alumnos' },
  { href: '/admin/entregas', label: 'Entregas' },
  { href: '/admin/asignaciones', label: 'Asignaciones' },
  { href: '/admin/revisores', label: 'Revisores' },
  { href: '/admin/configuracion', label: 'Configuración' },
]

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const session = await auth()
  if (!session || session.user.rol !== 'ADMIN') {
    redirect('/mi-semana')
  }

  return (
    <div>
      <div className="mb-6 flex flex-wrap gap-4 text-sm border-b pb-4">
        {NAV_ITEMS.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className="text-slate-600 hover:text-slate-900"
          >
            {item.label}
          </Link>
        ))}
      </div>
      {children}
    </div>
  )
}
