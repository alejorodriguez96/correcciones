'use client'

import { useRouter } from 'next/navigation'
import Link from 'next/link'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Button } from '@/components/ui/button'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { EstadoBadge } from '@/components/correcciones/EstadoBadge'

interface Props {
  alumnos: Array<{ id: string; nombre: string; legajo: string | null }>
  tps: Array<{ id: string; titulo: string }>
  docentes: Array<{ id: string; nombre: string }>
  esAdmin: boolean
  filtrosActivos: Record<string, string | undefined>
  correcciones: Array<{
    id: string
    estado: string
    notaSugerida: number | null
    actualizadaEn: Date | string
    alumno: { nombre: string; legajo: string | null }
    tp: { titulo: string }
    docente: { nombre: string }
    aprobadaPor: { nombre: string } | null
  }>
}

export function FiltrosHistorial({
  alumnos,
  tps,
  docentes,
  esAdmin,
  filtrosActivos,
  correcciones,
}: Props) {
  const router = useRouter()

  function actualizarFiltro(clave: string, valor: string) {
    const params = new URLSearchParams(filtrosActivos as Record<string, string>)
    if (valor && valor !== 'todos') {
      params.set(clave, valor)
    } else {
      params.delete(clave)
    }
    router.push(`/historial?${params.toString()}`)
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-3">
        <Select
          value={filtrosActivos.alumnoId ?? 'todos'}
          onValueChange={(v) => actualizarFiltro('alumnoId', v)}
        >
          <SelectTrigger className="w-48">
            <SelectValue placeholder="Alumno" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="todos">Todos los alumnos</SelectItem>
            {alumnos.map((a) => (
              <SelectItem key={a.id} value={a.id}>
                {a.nombre} ({a.legajo ?? '—'})
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select
          value={filtrosActivos.tpId ?? 'todos'}
          onValueChange={(v) => actualizarFiltro('tpId', v)}
        >
          <SelectTrigger className="w-48">
            <SelectValue placeholder="TP" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="todos">Todos los TPs</SelectItem>
            {tps.map((t) => (
              <SelectItem key={t.id} value={t.id}>
                {t.titulo}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select
          value={filtrosActivos.estado ?? 'todos'}
          onValueChange={(v) => actualizarFiltro('estado', v)}
        >
          <SelectTrigger className="w-48">
            <SelectValue placeholder="Estado" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="todos">Todos los estados</SelectItem>
            <SelectItem value="BORRADOR">Borrador</SelectItem>
            <SelectItem value="PENDIENTE_REVISION">En revisión</SelectItem>
            <SelectItem value="APROBADA">Aprobada</SelectItem>
            <SelectItem value="REQUIERE_CAMBIOS">Requiere cambios</SelectItem>
          </SelectContent>
        </Select>

        {esAdmin && (
          <Select
            value={filtrosActivos.docenteId ?? 'todos'}
            onValueChange={(v) => actualizarFiltro('docenteId', v)}
          >
            <SelectTrigger className="w-48">
              <SelectValue placeholder="Docente" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="todos">Todos los docentes</SelectItem>
              {docentes.map((d) => (
                <SelectItem key={d.id} value={d.id}>
                  {d.nombre}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}

        <Button variant="ghost" onClick={() => router.push('/historial')}>
          Limpiar filtros
        </Button>
      </div>

      <p className="text-sm text-slate-500">{correcciones.length} correcciones</p>

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Alumno</TableHead>
            <TableHead>TP</TableHead>
            <TableHead>Docente</TableHead>
            <TableHead>Estado</TableHead>
            <TableHead>Nota</TableHead>
            <TableHead>Acción</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {correcciones.map((c) => (
            <TableRow key={c.id}>
              <TableCell>
                {c.alumno.nombre} ({c.alumno.legajo ?? '—'})
              </TableCell>
              <TableCell className="text-sm">{c.tp.titulo}</TableCell>
              <TableCell className="text-sm">{c.docente.nombre}</TableCell>
              <TableCell>
                <EstadoBadge
                  estado={
                    c.estado as
                      | 'APROBADA'
                      | 'BORRADOR'
                      | 'PENDIENTE_REVISION'
                      | 'REQUIERE_CAMBIOS'
                      | 'PENDIENTE'
                  }
                />
              </TableCell>
              <TableCell>{c.notaSugerida ?? '—'}</TableCell>
              <TableCell>
                <Button asChild size="sm" variant="outline">
                  <Link href={`/correccion/${c.id}`}>Ver</Link>
                </Button>
              </TableCell>
            </TableRow>
          ))}
          {correcciones.length === 0 && (
            <TableRow>
              <TableCell colSpan={6} className="text-center text-slate-500 py-8">
                No hay correcciones con esos filtros.
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </div>
  )
}
