'use client'

import { useState, useRef } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'

interface Alumno {
  id: string
  nombre: string
  legajo: string | null
  email: string | null
}

interface Props {
  alumnos: Alumno[]
}

export function GestionAlumnos({ alumnos: inicial }: Props) {
  const [alumnos, setAlumnos] = useState(inicial)
  const [abrirNuevo, setAbrirNuevo] = useState(false)
  const [nombre, setNombre] = useState('')
  const [legajo, setLegajo] = useState('')
  const [email, setEmail] = useState('')
  const [guardando, setGuardando] = useState(false)
  const [error, setError] = useState('')
  const [importando, setImportando] = useState(false)
  const [mensajeImport, setMensajeImport] = useState('')
  const fileRef = useRef<HTMLInputElement>(null)
  const [sincronizando, setSincronizando] = useState(false)
  const [resultadoSync, setResultadoSync] = useState<{
    creados: number
    actualizados: number
    desactivados: number
    errores: string[]
  } | null>(null)
  const [errorSync, setErrorSync] = useState('')

  async function crearAlumno(e: React.FormEvent) {
    e.preventDefault()
    setGuardando(true)
    setError('')
    const res = await fetch('/api/alumnos', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ nombre, legajo, email: email || undefined }),
    })
    if (!res.ok) {
      const data = await res.json().catch(() => ({}))
      setError(data.error ?? 'Error al crear alumno')
      setGuardando(false)
      return
    }
    const nuevo = await res.json()
    setAlumnos((prev) => [...prev, nuevo])
    setNombre('')
    setLegajo('')
    setEmail('')
    setAbrirNuevo(false)
    setGuardando(false)
  }

  async function importarCSV(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    setImportando(true)
    setMensajeImport('')
    const formData = new FormData()
    formData.append('file', file)
    const res = await fetch('/api/alumnos/importar', { method: 'POST', body: formData })
    const data = await res.json().catch(() => ({}))
    if (res.ok) {
      setMensajeImport(`${data.creados} alumnos importados`)
      const nuevos = await fetch('/api/alumnos').then((r) => r.json())
      setAlumnos(nuevos)
    } else {
      setMensajeImport(data.error ?? 'Error al importar')
    }
    setImportando(false)
    if (fileRef.current) fileRef.current.value = ''
  }

  async function sincronizarCanvas() {
    setSincronizando(true)
    setResultadoSync(null)
    setErrorSync('')
    try {
      const res = await fetch('/api/alumnos/canvas-sync', { method: 'POST' })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) {
        setErrorSync(data.error ?? 'Error al sincronizar')
        return
      }
      setResultadoSync(data)
      const actualizados = await fetch('/api/alumnos').then((r) => r.json())
      setAlumnos(actualizados)
    } catch {
      setErrorSync('Error de red al sincronizar')
    } finally {
      setSincronizando(false)
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center flex-wrap gap-2">
        <p className="text-sm text-slate-500">{alumnos.length} alumnos</p>
        <div className="flex gap-2">
          <div>
            <input
              ref={fileRef}
              type="file"
              accept=".csv"
              className="hidden"
              id="csv-alumnos"
              onChange={importarCSV}
            />
            <label htmlFor="csv-alumnos">
              <Button
                size="sm"
                variant="outline"
                asChild
                disabled={importando}
              >
                <span>{importando ? 'Importando...' : 'Importar CSV'}</span>
              </Button>
            </label>
          </div>
          <Button
            size="sm"
            variant="outline"
            onClick={sincronizarCanvas}
            disabled={sincronizando}
          >
            {sincronizando ? 'Sincronizando...' : 'Sincronizar con Canvas'}
          </Button>
          <Button size="sm" onClick={() => setAbrirNuevo(true)}>
            Nuevo alumno
          </Button>
        </div>
      </div>

      {mensajeImport && (
        <p className="text-sm text-slate-600 bg-slate-50 border rounded px-3 py-2">{mensajeImport}</p>
      )}

      {resultadoSync && (
        <div className="text-sm text-green-700 bg-green-50 border border-green-200 rounded px-3 py-2">
          Sync completado: {resultadoSync.creados} creados, {resultadoSync.actualizados} actualizados,{' '}
          {resultadoSync.desactivados} desactivados
          {resultadoSync.errores.length > 0 && (
            <ul className="mt-1 list-disc list-inside text-red-600">
              {resultadoSync.errores.map((e, i) => (
                <li key={i}>{e}</li>
              ))}
            </ul>
          )}
        </div>
      )}
      {errorSync && (
        <p className="text-sm text-red-600">{errorSync}</p>
      )}

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Nombre</TableHead>
            <TableHead>Legajo</TableHead>
            <TableHead>Email</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {alumnos.map((a) => (
            <TableRow key={a.id}>
              <TableCell>{a.nombre}</TableCell>
              <TableCell className="font-mono text-sm">{a.legajo ?? '—'}</TableCell>
              <TableCell className="text-sm text-slate-600">{a.email ?? '—'}</TableCell>
            </TableRow>
          ))}
          {alumnos.length === 0 && (
            <TableRow>
              <TableCell colSpan={3} className="text-center text-slate-500 py-8">
                No hay alumnos registrados.
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>

      <Dialog open={abrirNuevo} onOpenChange={setAbrirNuevo}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Nuevo alumno</DialogTitle>
          </DialogHeader>
          <form onSubmit={crearAlumno} className="space-y-4">
            <div>
              <Label>Nombre</Label>
              <Input value={nombre} onChange={(e) => setNombre(e.target.value)} required />
            </div>
            <div>
              <Label>Legajo</Label>
              <Input value={legajo} onChange={(e) => setLegajo(e.target.value)} required />
            </div>
            <div>
              <Label>Email (opcional)</Label>
              <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
            </div>
            {error && <p className="text-sm text-red-600">{error}</p>}
            <div className="flex gap-2 justify-end">
              <Button type="button" variant="ghost" onClick={() => setAbrirNuevo(false)}>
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
