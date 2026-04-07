import { NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function POST(
  request: Request,
  { params }: { params: { id: string } }
) {
  const session = await auth()
  if (!session) return NextResponse.json({ error: 'No autorizado' }, { status: 403 })

  const { comentario } = await request.json()

  if (!comentario?.trim()) {
    return NextResponse.json({ error: 'El comentario es requerido' }, { status: 400 })
  }

  const correccion = await prisma.correccion.findUnique({
    where: { id: params.id },
    include: { asignacion: true },
  })

  if (!correccion) return NextResponse.json({ error: 'No encontrada' }, { status: 404 })
  if (correccion.estado !== 'PENDIENTE_REVISION') {
    return NextResponse.json({ error: 'Estado inválido para pedir cambios' }, { status: 400 })
  }

  const semanaRevision = await prisma.semanaRevision.findUnique({
    where: { semana: correccion.asignacion.semana },
  })

  const esRevisor = semanaRevision?.revisorId === session.user.id
  const esAdmin = session.user.rol === 'ADMIN'

  if (!esRevisor && !esAdmin) {
    return NextResponse.json({ error: 'Solo el revisor puede pedir cambios' }, { status: 403 })
  }

  await prisma.$transaction(async (tx) => {
    await tx.correccion.update({
      where: { id: params.id },
      data: { estado: 'REQUIERE_CAMBIOS', comentarioRevisor: comentario },
    })

    await tx.auditLog.create({
      data: {
        correccionId: params.id,
        accion: 'requiere_cambios',
        detalle: comentario,
        usuarioId: session.user.id,
      },
    })
  })

  return NextResponse.json({ ok: true })
}
