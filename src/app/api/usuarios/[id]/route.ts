import { NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function PATCH(
  request: Request,
  { params }: { params: { id: string } }
) {
  const session = await auth()
  if (!session || session.user.rol !== 'ADMIN') {
    return NextResponse.json({ error: 'No autorizado' }, { status: 403 })
  }

  const body = await request.json()
  const { nombre, rol, activo } = body

  const usuario = await prisma.usuario.update({
    where: { id: params.id },
    data: { nombre, rol, activo },
    select: { id: true, nombre: true, email: true, rol: true, activo: true },
  })

  return NextResponse.json(usuario)
}
