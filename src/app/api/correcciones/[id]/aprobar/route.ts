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
    include: { asignacion: { include: { entrega: true } } },
  })

  if (!correccion) return NextResponse.json({ error: 'No encontrada' }, { status: 404 })
  if (correccion.estado !== 'PENDIENTE_REVISION') {
    return NextResponse.json(
      { error: 'Solo se pueden aprobar correcciones en estado pendiente_revision' },
      { status: 400 }
    )
  }

  const semanaRevision = await prisma.semanaRevision.findUnique({
    where: { semana: correccion.asignacion.semana },
  })

  const esRevisor = semanaRevision?.revisorId === session.user.id
  const esAdmin = session.user.rol === 'ADMIN'

  if (!esRevisor && !esAdmin) {
    return NextResponse.json({ error: 'Solo el revisor de la semana puede aprobar' }, { status: 403 })
  }

  await prisma.$transaction(async (tx) => {
    await tx.correccion.update({
      where: { id: params.id },
      data: {
        estado: 'APROBADA',
        aprobadaPorId: session.user.id,
        aprobadaEn: new Date(),
      },
    })

    await tx.entrega.update({
      where: { id: correccion.asignacion.entregaId },
      data: { estado: 'APROBADA' },
    })

    await tx.auditLog.create({
      data: { correccionId: params.id, accion: 'aprobada', usuarioId: session.user.id },
    })
  })

  return NextResponse.json({ ok: true })
}
