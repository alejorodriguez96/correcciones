'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'

interface SemanaRevision {
  id: string
  semana: Date | string
  revisor: { nombre: string }
}

interface Docente {
  id: string
  nombre: string
}

interface Props {
  semanas: SemanaRevision[]
  docentes: Docente[]
}

export function GestionRevisores({ semanas: inicial, docentes }: Props) {
  const [semanas, setSemanas] = useState(inicial)
  const [semana, setSemana] = useState('')
  const [docenteId, setDocenteId] = useState('')
  const [guardando, setGuardando] = useState(false)
  const [error, setError] = useState('')

  async function asignarRevisor(e: React.FormEvent) {
    e.preventDefault()
    setGuardando(true)
    setError('')
    const res = await fetch('/api/semanas-revision', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ semana, revisorId: docenteId }),
    })
    if (!res.ok) {
      const data = await res.json().catch(() => ({}))
      setError(data.error ?? 'Error al asignar revisor')
      setGuardando(false)
      return
    }
    const nueva = await res.json()
    const docente = docentes.find((d) => d.id === docenteId)!
    setSemanas((prev) => {
      const existente = prev.findIndex(
        (s) => new Date(s.semana).toISOString().split('T')[0] === semana
      )
      if (existente >= 0) {
        const copia = [...prev]
        copia[existente] = { ...nueva, revisor: docente }
        return copia
      }
      return [{ ...nueva, revisor: docente }, ...prev]
    })
    setSemana('')
    setDocenteId('')
    setGuardando(false)
  }

  return (
    <div className="space-y-6">
      <form onSubmit={asignarRevisor} className="bg-white border rounded-lg p-4 space-y-4">
        <h3 className="font-medium">Asignar revisor de semana</h3>
        <div className="flex flex-wrap gap-4 items-end">
          <div>
            <Label className="text-xs">Semana (lunes)</Label>
            <input
              type="date"
              className="block border rounded px-3 py-2 text-sm mt-1"
              value={semana}
              onChange={(e) => setSemana(e.target.value)}
              required
            />
          </div>
          <div>
            <Label className="text-xs">Revisor</Label>
            <select
              className="block border rounded px-3 py-2 text-sm mt-1 w-48"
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
          <Button type="submit" size="sm" disabled={guardando}>
            {guardando ? 'Guardando...' : 'Asignar'}
          </Button>
        </div>
        {error && <p className="text-sm text-red-600">{error}</p>}
      </form>

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Semana</TableHead>
            <TableHead>Revisor</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {semanas.map((s) => (
            <TableRow key={s.id}>
              <TableCell>{new Date(s.semana).toLocaleDateString('es-AR')}</TableCell>
              <TableCell>{s.revisor.nombre}</TableCell>
            </TableRow>
          ))}
          {semanas.length === 0 && (
            <TableRow>
              <TableCell colSpan={2} className="text-center text-slate-500 py-8">
                No hay revisores asignados.
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </div>
  )
}
