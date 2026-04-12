'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'

interface Correccion {
  id: string
  notaSugerida: number | null
  asignacion: {
    entrega: {
      alumno: { nombre: string; legajo: string | null }
      tp: { titulo: string }
    }
    docente: { nombre: string }
  }
}

interface Props {
  correcciones: Correccion[]
  total: number
  aprobadas: number
}

export function TablaRevision({ correcciones, total, aprobadas }: Props) {
  const router = useRouter()
  const [seleccionadas, setSeleccionadas] = useState<Set<string>>(new Set())
  const [procesando, setProcesando] = useState(false)

  function toggle(id: string) {
    setSeleccionadas((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  async function aprobarSeleccionadas() {
    setProcesando(true)
    await Promise.all(
      Array.from(seleccionadas).map((id) =>
        fetch(`/api/correcciones/${id}/aprobar`, { method: 'POST' })
      )
    )
    setProcesando(false)
    setSeleccionadas(new Set())
    router.refresh()
  }

  return (
    <div className="space-y-4">
      {/* Progreso */}
      <div className="bg-white border rounded-lg p-4 flex items-center justify-between">
        <div>
          <p className="text-sm text-slate-600">Progreso de la semana</p>
          <p className="text-xl font-bold">
            {aprobadas} / {total} aprobadas
          </p>
        </div>
        {seleccionadas.size > 0 && (
          <Button onClick={aprobarSeleccionadas} disabled={procesando}>
            Aprobar seleccionadas ({seleccionadas.size})
          </Button>
        )}
      </div>

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="w-10"></TableHead>
            <TableHead>Alumno</TableHead>
            <TableHead>TP</TableHead>
            <TableHead>Docente</TableHead>
            <TableHead>Nota</TableHead>
            <TableHead>Acción</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {correcciones.map((c) => (
            <TableRow key={c.id}>
              <TableCell>
                <Checkbox
                  checked={seleccionadas.has(c.id)}
                  onCheckedChange={() => toggle(c.id)}
                />
              </TableCell>
              <TableCell>
                <div>
                  <p className="font-medium">{c.asignacion.entrega.alumno.nombre}</p>
                  <p className="text-sm text-slate-500">
                    {c.asignacion.entrega.alumno.legajo ?? '—'}
                  </p>
                </div>
              </TableCell>
              <TableCell className="text-sm">{c.asignacion.entrega.tp.titulo}</TableCell>
              <TableCell className="text-sm">{c.asignacion.docente.nombre}</TableCell>
              <TableCell>{c.notaSugerida ?? '—'}</TableCell>
              <TableCell>
                <Button asChild size="sm" variant="outline">
                  <Link href={`/revision/${c.id}`}>Revisar</Link>
                </Button>
              </TableCell>
            </TableRow>
          ))}
          {correcciones.length === 0 && (
            <TableRow>
              <TableCell colSpan={6} className="text-center text-slate-500 py-8">
                No hay correcciones pendientes de revisión.
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </div>
  )
}
