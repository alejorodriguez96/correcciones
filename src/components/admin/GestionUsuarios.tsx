'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Badge } from '@/components/ui/badge'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'

interface Usuario {
  id: string
  nombre: string
  email: string
  rol: 'DOCENTE' | 'ADMIN'
  activo: boolean
}

interface Props {
  usuarios: Usuario[]
}

export function GestionUsuarios({ usuarios: inicial }: Props) {
  const [usuarios, setUsuarios] = useState(inicial)
  const [abrirNuevo, setAbrirNuevo] = useState(false)
  const [nombre, setNombre] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [rol, setRol] = useState<'DOCENTE' | 'ADMIN'>('DOCENTE')
  const [guardando, setGuardando] = useState(false)
  const [error, setError] = useState('')

  async function crearUsuario(e: React.FormEvent) {
    e.preventDefault()
    setGuardando(true)
    setError('')
    const res = await fetch('/api/usuarios', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ nombre, email, password, rol }),
    })
    if (!res.ok) {
      const data = await res.json().catch(() => ({}))
      setError(data.error ?? 'Error al crear usuario')
      setGuardando(false)
      return
    }
    const nuevo = await res.json()
    setUsuarios((prev) => [...prev, nuevo])
    setNombre('')
    setEmail('')
    setPassword('')
    setRol('DOCENTE')
    setAbrirNuevo(false)
    setGuardando(false)
  }

  async function toggleActivo(id: string, activo: boolean) {
    await fetch(`/api/usuarios/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ activo: !activo }),
    })
    setUsuarios((prev) => prev.map((u) => (u.id === id ? { ...u, activo: !activo } : u)))
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <p className="text-sm text-slate-500">{usuarios.length} usuarios</p>
        <Button size="sm" onClick={() => setAbrirNuevo(true)}>
          Nuevo usuario
        </Button>
      </div>

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Nombre</TableHead>
            <TableHead>Email</TableHead>
            <TableHead>Rol</TableHead>
            <TableHead>Estado</TableHead>
            <TableHead>Acción</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {usuarios.map((u) => (
            <TableRow key={u.id}>
              <TableCell>{u.nombre}</TableCell>
              <TableCell className="text-sm text-slate-600">{u.email}</TableCell>
              <TableCell>
                <Badge variant={u.rol === 'ADMIN' ? 'default' : 'secondary'}>{u.rol}</Badge>
              </TableCell>
              <TableCell>
                <Badge variant={u.activo ? 'default' : 'destructive'}>
                  {u.activo ? 'Activo' : 'Inactivo'}
                </Badge>
              </TableCell>
              <TableCell>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => toggleActivo(u.id, u.activo)}
                >
                  {u.activo ? 'Desactivar' : 'Activar'}
                </Button>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>

      <Dialog open={abrirNuevo} onOpenChange={setAbrirNuevo}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Nuevo usuario</DialogTitle>
          </DialogHeader>
          <form onSubmit={crearUsuario} className="space-y-4">
            <div>
              <Label>Nombre</Label>
              <Input value={nombre} onChange={(e) => setNombre(e.target.value)} required />
            </div>
            <div>
              <Label>Email</Label>
              <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
            </div>
            <div>
              <Label>Contraseña</Label>
              <Input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={6}
              />
            </div>
            <div>
              <Label>Rol</Label>
              <select
                className="w-full border rounded px-3 py-2 text-sm mt-1"
                value={rol}
                onChange={(e) => setRol(e.target.value as 'DOCENTE' | 'ADMIN')}
              >
                <option value="DOCENTE">Docente</option>
                <option value="ADMIN">Admin</option>
              </select>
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
