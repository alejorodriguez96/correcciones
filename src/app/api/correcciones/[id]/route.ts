import { NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { calcularNotaCalculada } from '@/lib/calculos'
import { puedeVerCorreccion, puedeEditarCorreccion } from '@/lib/permisos'
import type { EstadoCorreccion } from '@prisma/client'

// GET /api/correcciones/[id] — obtener corrección completa
export async function GET(
  _request: Request,
  { params }: { params: { id: string } }
) {
  const session = await auth()
  if (!session) return NextResponse.json({ error: 'No autorizado' }, { status: 403 })

  const correccion = await prisma.correccion.findUnique({
    where: { id: params.id },
    include: {
      asignacion: {
        include: {
          entrega: {
            include: {
              alumno: true,
              tp: { include: { rubrica: { include: { items: { orderBy: { orden: 'asc' } } } } } },
            },
          },
          docente: { select: { id: true, nombre: true } },
        },
      },
      items: { include: { itemRubrica: true } },
      aprobadaPor: { select: { id: true, nombre: true } },
      auditLog: { orderBy: { creadoEn: 'desc' } },
    },
  })

  if (!correccion) return NextResponse.json({ error: 'No encontrada' }, { status: 404 })

  if (
    !puedeVerCorreccion(session.user, {
      estado: correccion.estado,
      asignacion: { docenteId: correccion.asignacion.docenteId },
    })
  ) {
    return NextResponse.json({ error: 'No autorizado' }, { status: 403 })
  }

  return NextResponse.json(correccion)
}

// POST /api/correcciones/[id] — crear corrección para asignación [id]
export async function POST(
  _request: Request,
  { params }: { params: { id: string } }
) {
  const session = await auth()
  if (!session) return NextResponse.json({ error: 'No autorizado' }, { status: 403 })

  const asignacion = await prisma.asignacion.findUnique({
    where: { id: params.id },
  })

  if (!asignacion) return NextResponse.json({ error: 'Asignación no encontrada' }, { status: 404 })
  if (asignacion.docenteId !== session.user.id && session.user.rol !== 'ADMIN') {
    return NextResponse.json({ error: 'No autorizado' }, { status: 403 })
  }

  const existente = await prisma.correccion.findFirst({
    where: { asignacionId: params.id },
  })
  if (existente) return NextResponse.json(existente)

  const correccion = await prisma.correccion.create({
    data: { asignacionId: params.id },
  })

  await prisma.auditLog.create({
    data: { correccionId: correccion.id, accion: 'creada', usuarioId: session.user.id },
  })

  return NextResponse.json(correccion, { status: 201 })
}

// PUT /api/correcciones/[id] — guardar borrador o enviar a revisión
export async function PUT(
  request: Request,
  { params }: { params: { id: string } }
) {
  const session = await auth()
  if (!session) return NextResponse.json({ error: 'No autorizado' }, { status: 403 })

  const correccionExistente = await prisma.correccion.findUnique({
    where: { id: params.id },
    include: {
      asignacion: {
        include: {
          entrega: { include: { tp: true } },
        },
      },
    },
  })

  if (!correccionExistente) return NextResponse.json({ error: 'No encontrada' }, { status: 404 })

  if (
    !puedeEditarCorreccion(session.user, {
      estado: correccionExistente.estado,
      asignacion: { docenteId: correccionExistente.asignacion.docenteId },
    })
  ) {
    return NextResponse.json({ error: 'No autorizado' }, { status: 403 })
  }

  const body = await request.json()
  const { comentarioGeneral, items, notaSugerida, enviarARevision } = body

  const tp = correccionExistente.asignacion.entrega.tp
  const notaCalculada = calcularNotaCalculada(
    (items ?? []).map((i: { puntaje: number | null }) => i.puntaje ?? null)
  )

  const notaMaxima = tp.notaMaxima ? Number(tp.notaMaxima) : 10
  if (notaSugerida !== null && notaSugerida !== undefined) {
    if (Number(notaSugerida) < 0 || Number(notaSugerida) > notaMaxima) {
      return NextResponse.json(
        { error: `notaSugerida debe estar entre 0 y ${notaMaxima}` },
        { status: 400 }
      )
    }
  }

  const nuevoEstado: EstadoCorreccion = enviarARevision ? 'PENDIENTE_REVISION' : 'BORRADOR'

  const correccion = await prisma.$transaction(async (tx) => {
    await tx.itemCorreccion.deleteMany({ where: { correccionId: params.id } })

    if (items?.length) {
      await tx.itemCorreccion.createMany({
        data: items.map((item: {
          itemRubricaId: string
          puntaje?: number
          comentario?: string
        }) => ({
          correccionId: params.id,
          itemRubricaId: item.itemRubricaId,
          puntaje: item.puntaje ?? null,
          comentario: item.comentario ?? null,
        })),
      })
    }

    const updated = await tx.correccion.update({
      where: { id: params.id },
      data: {
        comentarioGeneral,
        notaCalculada,
        notaSugerida: notaSugerida !== undefined ? notaSugerida : null,
        estado: nuevoEstado,
      },
      include: { items: { include: { itemRubrica: true } } },
    })

    await tx.auditLog.create({
      data: {
        correccionId: params.id,
        accion: nuevoEstado === 'PENDIENTE_REVISION' ? 'enviada_a_revision' : 'guardado_borrador',
        usuarioId: session.user.id,
      },
    })

    return updated
  })

  return NextResponse.json(correccion)
}
