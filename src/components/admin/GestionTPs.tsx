'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Badge } from '@/components/ui/badge'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { EditorRubrica } from '@/components/admin/EditorRubrica'

interface TP {
  id: string
  titulo: string
  descripcion: string | null
  semana: Date | string
  tipoEvaluacion: 'NUMERICA' | 'CUALITATIVA' | 'MIXTA'
  notaMaxima: number | null
  activo: boolean
  rubricaId: string | null
}

interface Props {
  tps: TP[]
}

export function GestionTPs({ tps: inicial }: Props) {
  const [tps, setTps] = useState(inicial)
  const [abrirNuevo, setAbrirNuevo] = useState(false)
  const [rubricaAbierta, setRubricaAbierta] = useState<string | null>(null)
  const [tituloRubrica, setTituloRubrica] = useState('')
  const [titulo, setTitulo] = useState('')
  const [descripcion, setDescripcion] = useState('')
  const [semana, setSemana] = useState('')
  const [tipoEvaluacion, setTipoEvaluacion] = useState<'NUMERICA' | 'CUALITATIVA' | 'MIXTA'>('NUMERICA')
  const [notaMaxima, setNotaMaxima] = useState('10')
  const [guardando, setGuardando] = useState(false)
  const [error, setError] = useState('')

  async function crearTP(e: React.FormEvent) {
    e.preventDefault()
    setGuardando(true)
    setError('')
    const body: Record<string, unknown> = { titulo, descripcion, semana, tipoEvaluacion }
    if (tipoEvaluacion !== 'CUALITATIVA') body.notaMaxima = Number(notaMaxima)
    const res = await fetch('/api/tps', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    })
    if (!res.ok) {
      const data = await res.json().catch(() => ({}))
      setError(data.error ?? 'Error al crear TP')
      setGuardando(false)
      return
    }
    const nuevo = await res.json()
    setTps((prev) => [
      {
        ...nuevo,
        notaMaxima: nuevo.notaMaxima ? Number(nuevo.notaMaxima) : null,
        rubricaId: nuevo.rubrica?.id ?? null,
      },
      ...prev,
    ])
    setTitulo('')
    setDescripcion('')
    setSemana('')
    setTipoEvaluacion('NUMERICA')
    setNotaMaxima('10')
    setAbrirNuevo(false)
    setGuardando(false)
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <p className="text-sm text-slate-500">{tps.length} TPs</p>
        <Button size="sm" onClick={() => setAbrirNuevo(true)}>
          Nuevo TP
        </Button>
      </div>

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Título</TableHead>
            <TableHead>Semana</TableHead>
            <TableHead>Tipo</TableHead>
            <TableHead>Nota máx.</TableHead>
            <TableHead>Rúbrica</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {tps.map((t) => (
            <TableRow key={t.id}>
              <TableCell className="font-medium">{t.titulo}</TableCell>
              <TableCell className="text-sm">
                {new Date(t.semana).toLocaleDateString('es-AR')}
              </TableCell>
              <TableCell>
                <Badge variant="secondary">{t.tipoEvaluacion}</Badge>
              </TableCell>
              <TableCell className="text-sm">{t.notaMaxima ?? '—'}</TableCell>
              <TableCell>
                {t.rubricaId ? (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      if (!t.rubricaId) return
                      setRubricaAbierta(t.rubricaId)
                      setTituloRubrica(t.titulo)
                    }}
                  >
                    Editar rúbrica
                  </Button>
                ) : (
                  <span className="text-xs text-slate-400">Sin rúbrica</span>
                )}
              </TableCell>
            </TableRow>
          ))}
          {tps.length === 0 && (
            <TableRow>
              <TableCell colSpan={5} className="text-center text-slate-500 py-8">
                No hay TPs registrados.
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>

      {/* Modal: nuevo TP */}
      <Dialog open={abrirNuevo} onOpenChange={setAbrirNuevo}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Nuevo TP</DialogTitle>
          </DialogHeader>
          <form onSubmit={crearTP} className="space-y-4">
            <div>
              <Label>Título</Label>
              <Input value={titulo} onChange={(e) => setTitulo(e.target.value)} required />
            </div>
            <div>
              <Label>Descripción (opcional)</Label>
              <Textarea value={descripcion} onChange={(e) => setDescripcion(e.target.value)} rows={3} />
            </div>
            <div>
              <Label>Semana (lunes)</Label>
              <Input
                type="date"
                value={semana}
                onChange={(e) => setSemana(e.target.value)}
                required
              />
            </div>
            <div>
              <Label>Tipo de evaluación</Label>
              <select
                className="w-full border rounded px-3 py-2 text-sm mt-1"
                value={tipoEvaluacion}
                onChange={(e) => setTipoEvaluacion(e.target.value as typeof tipoEvaluacion)}
              >
                <option value="NUMERICA">Numérica</option>
                <option value="CUALITATIVA">Cualitativa</option>
                <option value="MIXTA">Mixta</option>
              </select>
            </div>
            {tipoEvaluacion !== 'CUALITATIVA' && (
              <div>
                <Label>Nota máxima</Label>
                <Input
                  type="number"
                  min={1}
                  value={notaMaxima}
                  onChange={(e) => setNotaMaxima(e.target.value)}
                  required
                />
              </div>
            )}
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

      {/* Modal: editor de rúbrica */}
      <Dialog
        open={rubricaAbierta !== null}
        onOpenChange={(open) => { if (!open) setRubricaAbierta(null) }}
      >
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Rúbrica — {tituloRubrica}</DialogTitle>
          </DialogHeader>
          {rubricaAbierta && <EditorRubrica rubricaId={rubricaAbierta} />}
        </DialogContent>
      </Dialog>
    </div>
  )
}
