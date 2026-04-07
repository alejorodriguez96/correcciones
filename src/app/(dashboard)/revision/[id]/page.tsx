import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { redirect, notFound } from 'next/navigation'
import { FormularioCorreccion } from '@/components/correcciones/FormularioCorreccion'
import { AccionesRevisor } from '@/components/revision/AccionesRevisor'
import { PanelComparacion } from '@/components/revision/PanelComparacion'
import { AuditLog } from '@/components/correcciones/AuditLog'

export default async function RevisionCorreccionPage({
  params,
}: {
  params: { id: string }
}) {
  const session = await auth()
  if (!session) redirect('/login')

  const correccion = await prisma.correccion.findUnique({
    where: { id: params.id },
    include: {
      asignacion: {
        include: {
          entrega: {
            include: {
              alumno: true,
              tp: {
                include: {
                  rubrica: { include: { items: { orderBy: { orden: 'asc' } } } },
                },
              },
            },
          },
          docente: { select: { id: true, nombre: true } },
        },
      },
      items: { include: { itemRubrica: true } },
      aprobadaPor: { select: { nombre: true } },
      auditLog: { orderBy: { creadoEn: 'desc' } },
    },
  })

  if (!correccion) notFound()

  const semanaRevision = await prisma.semanaRevision.findUnique({
    where: { semana: correccion.asignacion.semana },
  })

  const esRevisor = semanaRevision?.revisorId === session.user.id
  const esAdmin = session.user.rol === 'ADMIN'

  if (!esRevisor && !esAdmin) redirect('/revision')

  // Otras correcciones del mismo TP esta semana para comparar
  const otrasCorrecciones = await prisma.correccion.findMany({
    where: {
      id: { not: params.id },
      estado: { in: ['PENDIENTE_REVISION', 'APROBADA'] },
      asignacion: {
        semana: correccion.asignacion.semana,
        archivada: false,
        entrega: { tpId: correccion.asignacion.entrega.tpId },
      },
    },
    include: {
      asignacion: {
        include: {
          docente: { select: { nombre: true } },
          entrega: { include: { alumno: { select: { nombre: true } } } },
        },
      },
      items: { include: { itemRubrica: { select: { titulo: true } } } },
    },
    take: 4,
  })

  const { entrega } = correccion.asignacion

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-slate-900">
          Revisión — {entrega.alumno.nombre}
        </h1>
        <p className="text-sm text-slate-500">
          Corrección de: {correccion.asignacion.docente.nombre}
        </p>
      </div>

      <FormularioCorreccion
        correccion={{
          id: correccion.id,
          estado: correccion.estado,
          comentarioGeneral: correccion.comentarioGeneral,
          notaFinal: correccion.notaFinal ? Number(correccion.notaFinal) : null,
          comentarioRevisor: correccion.comentarioRevisor,
          items: correccion.items.map((i) => ({
            itemRubricaId: i.itemRubricaId,
            puntaje: i.puntaje ? Number(i.puntaje) : null,
            valorCualitativo: i.valorCualitativo,
            comentario: i.comentario,
          })),
        }}
        tpId={entrega.tp.id}
        tp={{
          titulo: entrega.tp.titulo,
          tipoEvaluacion: entrega.tp.tipoEvaluacion,
          notaMaxima: entrega.tp.notaMaxima ? Number(entrega.tp.notaMaxima) : null,
          rubrica: {
            items: (entrega.tp.rubrica?.items ?? []).map((item) => ({
              id: item.id,
              titulo: item.titulo,
              descripcion: item.descripcion,
              tipo: item.tipo,
              puntajeMaximo: item.puntajeMaximo ? Number(item.puntajeMaximo) : null,
              opcionesCualitativas: item.opcionesCualitativas,
              peso: Number(item.peso),
            })),
          },
        }}
        alumno={{ nombre: entrega.alumno.nombre, legajo: entrega.alumno.legajo }}
        urlMr={entrega.urlMr}
      />

      {otrasCorrecciones.length > 0 && (
        <PanelComparacion
          otrasCorrecciones={otrasCorrecciones.map((c) => ({
            id: c.id,
            notaFinal: c.notaFinal ? Number(c.notaFinal) : null,
            asignacion: {
              docente: { nombre: c.asignacion.docente.nombre },
              entrega: { alumno: { nombre: c.asignacion.entrega.alumno.nombre } },
            },
            items: c.items.map((i) => ({
              itemRubrica: { titulo: i.itemRubrica.titulo },
              puntaje: i.puntaje ? Number(i.puntaje) : null,
              valorCualitativo: i.valorCualitativo,
            })),
          }))}
        />
      )}

      {correccion.estado === 'PENDIENTE_REVISION' && (
        <AccionesRevisor correccionId={correccion.id} />
      )}

      {correccion.auditLog.length > 0 && (
        <div className="pt-4 border-t max-w-4xl">
          <AuditLog
            entradas={correccion.auditLog.map((a) => ({
              id: a.id,
              accion: a.accion,
              detalle: a.detalle,
              usuarioId: a.usuarioId,
              creadoEn: a.creadoEn,
            }))}
          />
        </div>
      )}
    </div>
  )
}
