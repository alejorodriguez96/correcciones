import { NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function POST(
  _request: Request,
  { params }: { params: { id: string } }
) {
  const session = await auth()
  if (!session) return NextResponse.json({ error: 'No autorizado' }, { status: 403 })

  const correccion = await prisma.correccion.findUnique({
    where: { id: params.id },
    include: { asignacion: true },
  })

  if (!correccion) return NextResponse.json({ error: 'No encontrada' }, { status: 404 })
  if (correccion.estado !== 'REQUIERE_CAMBIOS') {
    return NextResponse.json(
      { error: 'Solo se puede reenviar desde el estado requiere_cambios' },
      { status: 400 }
    )
  }
  if (correccion.asignacion.docenteId !== session.user.id && session.user.rol !== 'ADMIN') {
    return NextResponse.json({ error: 'No autorizado' }, { status: 403 })
  }

  await prisma.$transaction(async (tx) => {
    await tx.correccion.update({
      where: { id: params.id },
      data: { estado: 'PENDIENTE_REVISION', comentarioRevisor: null },
    })

    await tx.auditLog.create({
      data: { correccionId: params.id, accion: 'reenviada_a_revision', usuarioId: session.user.id },
    })
  })

  return NextResponse.json({ ok: true })
}
