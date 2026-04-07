import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import { EstadoBadge } from '@/components/correcciones/EstadoBadge'
import { Button } from '@/components/ui/button'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { IniciarCorreccionButton } from '@/components/correcciones/IniciarCorreccionButton'

function getLunesDeSemana(): Date {
  const d = new Date()
  const dia = d.getDay()
  const diff = d.getDate() - dia + (dia === 0 ? -6 : 1)
  d.setDate(diff)
  d.setHours(0, 0, 0, 0)
  return d
}

export default async function MiSemanaPage() {
  const session = await auth()
  if (!session) redirect('/login')

  const semanaActual = getLunesDeSemana()

  const asignaciones = await prisma.asignacion.findMany({
    where: {
      docenteId: session.user.id,
      semana: semanaActual,
      archivada: false,
    },
    include: {
      entrega: { include: { alumno: true, tp: true } },
      correcciones: {
        orderBy: { creadaEn: 'desc' },
        take: 1,
      },
    },
    orderBy: { asignadoEn: 'asc' },
  })

  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-900 mb-2">Mi semana</h1>
      <p className="text-slate-500 text-sm mb-6">
        {semanaActual.toLocaleDateString('es-AR', {
          weekday: 'long',
          day: 'numeric',
          month: 'long',
          year: 'numeric',
        })}
      </p>

      {asignaciones.length === 0 ? (
        <p className="text-slate-500 text-center py-12">
          No tenés entregas asignadas para esta semana.
        </p>
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Alumno</TableHead>
              <TableHead>TP</TableHead>
              <TableHead>MR</TableHead>
              <TableHead>Estado</TableHead>
              <TableHead>Acción</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {asignaciones.map((asignacion) => {
              const correccion = asignacion.correcciones[0]
              const estadoCorreccion = correccion?.estado ?? 'PENDIENTE'

              return (
                <TableRow key={asignacion.id}>
                  <TableCell>
                    <div>
                      <p className="font-medium">{asignacion.entrega.alumno.nombre}</p>
                      <p className="text-sm text-slate-500">
                        Legajo: {asignacion.entrega.alumno.legajo}
                      </p>
                    </div>
                  </TableCell>
                  <TableCell className="text-sm">{asignacion.entrega.tp.titulo}</TableCell>
                  <TableCell>
                    <a
                      href={asignacion.entrega.urlMr}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-600 hover:underline text-sm"
                    >
                      Ver MR ↗
                    </a>
                  </TableCell>
                  <TableCell>
                    <EstadoBadge
                      estado={
                        estadoCorreccion as
                          | 'BORRADOR'
                          | 'PENDIENTE_REVISION'
                          | 'APROBADA'
                          | 'REQUIERE_CAMBIOS'
                          | 'PENDIENTE'
                      }
                    />
                  </TableCell>
                  <TableCell>
                    {correccion ? (
                      <Button asChild size="sm" variant="outline">
                        <Link href={`/correccion/${correccion.id}`}>
                          {estadoCorreccion === 'REQUIERE_CAMBIOS' ? 'Editar' : 'Ver'}
                        </Link>
                      </Button>
                    ) : (
                      <IniciarCorreccionButton asignacionId={asignacion.id} />
                    )}
                  </TableCell>
                </TableRow>
              )
            })}
          </TableBody>
        </Table>
      )}
    </div>
  )
}
