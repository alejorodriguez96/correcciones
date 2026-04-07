import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { redirect, notFound } from 'next/navigation'
import { FormularioCorreccion } from '@/components/correcciones/FormularioCorreccion'
import { AuditLog } from '@/components/correcciones/AuditLog'
import { puedeVerCorreccion } from '@/lib/permisos'

export default async function CorreccionPage({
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
        },
      },
      items: true,
      auditLog: { orderBy: { creadoEn: 'desc' } },
    },
  })

  if (!correccion) notFound()

  if (
    !puedeVerCorreccion(session.user, {
      estado: correccion.estado,
      asignacion: { docenteId: correccion.asignacion.docenteId },
    })
  ) {
    redirect('/mi-semana')
  }

  const { entrega } = correccion.asignacion

  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-900 mb-6">
        Corrección — {entrega.alumno.nombre}
      </h1>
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

      {correccion.auditLog.length > 0 && (
        <div className="mt-8 pt-6 border-t max-w-4xl">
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
