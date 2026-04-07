import { NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function DELETE(
  _request: Request,
  { params }: { params: { id: string; itemId: string } }
) {
  const session = await auth()
  if (!session || session.user.rol !== 'ADMIN') {
    return NextResponse.json({ error: 'No autorizado' }, { status: 403 })
  }

  const item = await prisma.itemRubrica.findUnique({
    where: { id: params.itemId },
  })

  if (!item || item.rubricaId !== params.id) {
    return NextResponse.json({ error: 'No encontrado' }, { status: 404 })
  }

  await prisma.itemRubrica.delete({ where: { id: params.itemId } })

  return new NextResponse(null, { status: 204 })
}
