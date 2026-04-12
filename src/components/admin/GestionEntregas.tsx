'use client'

import { useState, useRef } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Badge } from '@/components/ui/badge'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { EstadoBadge } from '@/components/correcciones/EstadoBadge'

interface Entrega {
  id: string
  urlMR: string
  estado: string
  creadaEn: Date | string
  alumno: { nombre: string; legajo: string | null }
  tp: { titulo: string }
}

interface Alumno {
  id: string
  nombre: string
  legajo: string | null
}

interface TP {
  id: string
  titulo: string
}

interface Props {
  entregas: Entrega[]
  alumnos: Alumno[]
  tps: TP[]
}

export function GestionEntregas({ entregas: inicial, alumnos, tps }: Props) {
  const [entregas, setEntregas] = useState(inicial)
  const [abrirNueva, setAbrirNueva] = useState(false)
  const [alumnoId, setAlumnoId] = useState('')
  const [tpId, setTpId] = useState('')
  const [urlMR, setUrlMR] = useState('')
  const [guardando, setGuardando] = useState(false)
  const [error, setError] = useState('')
  const [importando, setImportando] = useState(false)
  const [mensajeImport, setMensajeImport] = useState('')
  const fileRef = useRef<HTMLInputElement>(null)

  async function crearEntrega(e: React.FormEvent) {
    e.preventDefault()
    setGuardando(true)
    setError('')
    const res = await fetch('/api/entregas', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ alumnoId, tpId, urlMr: urlMR }),
    })
    if (!res.ok) {
      const data = await res.json().catch(() => ({}))
      setError(data.error ?? 'Error al crear entrega')
      setGuardando(false)
      return
    }
    const nueva = await res.json()
    const alumno = alumnos.find((a) => a.id === alumnoId)!
    const tp = tps.find((t) => t.id === tpId)!
    setEntregas((prev) => [{ ...nueva, alumno, tp }, ...prev])
    setAlumnoId('')
    setTpId('')
    setUrlMR('')
    setAbrirNueva(false)
    setGuardando(false)
  }

  async function importarCSV(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    setImportando(true)
    setMensajeImport('')
    const formData = new FormData()
    formData.append('file', file)
    const res = await fetch('/api/entregas/importar', { method: 'POST', body: formData })
    const data = await res.json().catch(() => ({}))
    if (res.ok) {
      setMensajeImport(`${data.creadas} entregas importadas`)
    } else {
      setMensajeImport(data.error ?? 'Error al importar')
    }
    setImportando(false)
    if (fileRef.current) fileRef.current.value = ''
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center flex-wrap gap-2">
        <p className="text-sm text-slate-500">{entregas.length} entregas</p>
        <div className="flex gap-2">
          <div>
            <input
              ref={fileRef}
              type="file"
              accept=".csv"
              className="hidden"
              id="csv-entregas"
              onChange={importarCSV}
            />
            <label htmlFor="csv-entregas">
              <Button size="sm" variant="outline" asChild disabled={importando}>
                <span>{importando ? 'Importando...' : 'Importar CSV'}</span>
              </Button>
            </label>
          </div>
          <Button size="sm" onClick={() => setAbrirNueva(true)}>
            Nueva entrega
          </Button>
        </div>
      </div>

      {mensajeImport && (
        <p className="text-sm text-slate-600 bg-slate-50 border rounded px-3 py-2">{mensajeImport}</p>
      )}

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Alumno</TableHead>
            <TableHead>TP</TableHead>
            <TableHead>Estado</TableHead>
            <TableHead>MR</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {entregas.map((e) => (
            <TableRow key={e.id}>
              <TableCell>
                {e.alumno.nombre} ({e.alumno.legajo ?? '—'})
              </TableCell>
              <TableCell className="text-sm">{e.tp.titulo}</TableCell>
              <TableCell>
                <EstadoBadge
                  estado={
                    e.estado as
                      | 'APROBADA'
                      | 'BORRADOR'
                      | 'PENDIENTE_REVISION'
                      | 'REQUIERE_CAMBIOS'
                      | 'PENDIENTE'
                  }
                />
              </TableCell>
              <TableCell>
                <a
                  href={e.urlMR}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm text-blue-600 hover:underline"
                >
                  Ver MR
                </a>
              </TableCell>
            </TableRow>
          ))}
          {entregas.length === 0 && (
            <TableRow>
              <TableCell colSpan={4} className="text-center text-slate-500 py-8">
                No hay entregas registradas.
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>

      <Dialog open={abrirNueva} onOpenChange={setAbrirNueva}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Nueva entrega</DialogTitle>
          </DialogHeader>
          <form onSubmit={crearEntrega} className="space-y-4">
            <div>
              <Label>Alumno</Label>
              <select
                className="w-full border rounded px-3 py-2 text-sm mt-1"
                value={alumnoId}
                onChange={(e) => setAlumnoId(e.target.value)}
                required
              >
                <option value="">Seleccionar alumno</option>
                {alumnos.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.nombre} ({a.legajo ?? '—'})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <Label>TP</Label>
              <select
                className="w-full border rounded px-3 py-2 text-sm mt-1"
                value={tpId}
                onChange={(e) => setTpId(e.target.value)}
                required
              >
                <option value="">Seleccionar TP</option>
                {tps.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.titulo}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <Label>URL del MR</Label>
              <Input
                type="url"
                value={urlMR}
                onChange={(e) => setUrlMR(e.target.value)}
                required
                placeholder="https://gitlab.example.com/..."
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
