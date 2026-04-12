'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Badge } from '@/components/ui/badge'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'

interface Asignacion {
  id: string
  semana: Date | string
  archivada: boolean
  docente: { nombre: string }
  entrega: {
    alumno: { nombre: string; legajo: string | null }
    tp: { titulo: string }
  }
}

interface Docente {
  id: string
  nombre: string
}

interface Entrega {
  id: string
  alumno: { nombre: string; legajo: string | null }
  tp: { titulo: string }
}

interface Props {
  asignaciones: Asignacion[]
  docentes: Docente[]
  entregas: Entrega[]
}

export function GestionAsignaciones({ asignaciones: inicial, docentes, entregas }: Props) {
  const [asignaciones, setAsignaciones] = useState(inicial)
  const [abrirNueva, setAbrirNueva] = useState(false)
  const [docenteId, setDocenteId] = useState('')
  const [entregaId, setEntregaId] = useState('')
  const [semana, setSemana] = useState('')
  const [guardando, setGuardando] = useState(false)
  const [error, setError] = useState('')

  async function crearAsignacion(e: React.FormEvent) {
    e.preventDefault()
    setGuardando(true)
    setError('')
    const res = await fetch('/api/asignaciones', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ docenteId, entregaId, semana }),
    })
    if (!res.ok) {
      const data = await res.json().catch(() => ({}))
      setError(data.error ?? 'Error al crear asignación')
      setGuardando(false)
      return
    }
    const nueva = await res.json()
    const docente = docentes.find((d) => d.id === docenteId)!
    const entrega = entregas.find((e) => e.id === entregaId)!
    setAsignaciones((prev) => [{ ...nueva, docente, entrega }, ...prev])
    setDocenteId('')
    setEntregaId('')
    setSemana('')
    setAbrirNueva(false)
    setGuardando(false)
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <p className="text-sm text-slate-500">{asignaciones.length} asignaciones</p>
        <Button size="sm" onClick={() => setAbrirNueva(true)}>
          Nueva asignación
        </Button>
      </div>

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Alumno</TableHead>
            <TableHead>TP</TableHead>
            <TableHead>Docente</TableHead>
            <TableHead>Semana</TableHead>
            <TableHead>Estado</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {asignaciones.map((a) => (
            <TableRow key={a.id}>
              <TableCell>
                {a.entrega.alumno.nombre} ({a.entrega.alumno.legajo ?? '—'})
              </TableCell>
              <TableCell className="text-sm">{a.entrega.tp.titulo}</TableCell>
              <TableCell className="text-sm">{a.docente.nombre}</TableCell>
              <TableCell className="text-sm">
                {new Date(a.semana).toLocaleDateString('es-AR')}
              </TableCell>
              <TableCell>
                <Badge variant={a.archivada ? 'secondary' : 'default'}>
                  {a.archivada ? 'Archivada' : 'Activa'}
                </Badge>
              </TableCell>
            </TableRow>
          ))}
          {asignaciones.length === 0 && (
            <TableRow>
              <TableCell colSpan={5} className="text-center text-slate-500 py-8">
                No hay asignaciones registradas.
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>

      <Dialog open={abrirNueva} onOpenChange={setAbrirNueva}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Nueva asignación</DialogTitle>
          </DialogHeader>
          <form onSubmit={crearAsignacion} className="space-y-4">
            <div>
              <Label>Entrega</Label>
              <select
                className="w-full border rounded px-3 py-2 text-sm mt-1"
                value={entregaId}
                onChange={(e) => setEntregaId(e.target.value)}
                required
              >
                <option value="">Seleccionar entrega</option>
                {entregas.map((e) => (
                  <option key={e.id} value={e.id}>
                    {e.alumno.nombre} ({e.alumno.legajo ?? '—'}) — {e.tp.titulo}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <Label>Docente</Label>
              <select
                className="w-full border rounded px-3 py-2 text-sm mt-1"
                value={docenteId}
                onChange={(e) => setDocenteId(e.target.value)}
                required
              >
                <option value="">Seleccionar docente</option>
                {docentes.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.nombre}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <Label>Semana</Label>
              <input
                type="date"
                className="w-full border rounded px-3 py-2 text-sm mt-1"
                value={semana}
                onChange={(e) => setSemana(e.target.value)}
                required
              />
            </div>
            {error && <p className="text-sm text-red-600">{error}</p>}
            <div className="flex gap-2 justify-end">
              <Button type="button" variant="ghost" onClick={() => setAbrirNueva(false)}>
                Cancelar
              </Button>
              <Button type="submit" disabled={guardando}>
                {guardando ? 'Guardando...' : 'Crear'}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}
