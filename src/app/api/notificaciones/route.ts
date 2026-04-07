import { NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function GET() {
  const session = await auth()
  if (!session) return NextResponse.json({ error: 'No autorizado' }, { status: 403 })

  const cantidad = await prisma.correccion.count({
    where: {
      estado: 'REQUIERE_CAMBIOS',
      asignacion: { docenteId: session.user.id, archivada: false },
    },
  })

  return NextResponse.json({ cantidad })
}
