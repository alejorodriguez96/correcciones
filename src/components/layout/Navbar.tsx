'use client'

import Link from 'next/link'
import { signOut } from 'next-auth/react'
import { Button } from '@/components/ui/button'
import { BadgeNotificaciones } from '@/components/layout/BadgeNotificaciones'

interface Props {
  usuario: { name: string; email: string; rol: string }
}

export function Navbar({ usuario }: Props) {
  const esAdmin = usuario.rol === 'ADMIN'

  return (
    <nav className="bg-white border-b border-slate-200 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto flex items-center justify-between h-16">
        <div className="flex items-center gap-6">
          <span className="font-semibold text-slate-900">Correcciones</span>
          <Link href="/mi-semana" className="text-sm text-slate-600 hover:text-slate-900">
            Mi semana
            <BadgeNotificaciones />
          </Link>
          <Link href="/revision" className="text-sm text-slate-600 hover:text-slate-900">
            Revisión
          </Link>
          <Link href="/historial" className="text-sm text-slate-600 hover:text-slate-900">
            Historial
          </Link>
          {esAdmin && (
            <Link href="/admin" className="text-sm text-slate-600 hover:text-slate-900">
              Admin
            </Link>
          )}
        </div>
        <div className="flex items-center gap-3">
          <span className="text-sm text-slate-600">{usuario.name}</span>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => signOut({ callbackUrl: '/login' })}
          >
            Salir
          </Button>
        </div>
      </div>
    </nav>
  )
}
