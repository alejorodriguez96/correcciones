import { describe, it, expect } from 'vitest'
import { esAdmin, puedeVerCorreccion, puedeEditarCorreccion } from '@/lib/permisos'

describe('esAdmin', () => {
  it('retorna true para rol ADMIN', () => {
    expect(esAdmin({ id: '1', rol: 'ADMIN' })).toBe(true)
  })

  it('retorna false para rol DOCENTE', () => {
    expect(esAdmin({ id: '1', rol: 'DOCENTE' })).toBe(false)
  })
})

describe('puedeVerCorreccion', () => {
  const aprobada = { estado: 'APROBADA' as const, asignacion: { docenteId: 'doc-1' } }
  const borrador = { estado: 'BORRADOR' as const, asignacion: { docenteId: 'doc-1' } }
  const pendiente = { estado: 'PENDIENTE_REVISION' as const, asignacion: { docenteId: 'doc-1' } }
  const cambios = { estado: 'REQUIERE_CAMBIOS' as const, asignacion: { docenteId: 'doc-1' } }

  it('admin puede ver cualquier corrección', () => {
    expect(puedeVerCorreccion({ id: 'admin', rol: 'ADMIN' }, borrador)).toBe(true)
  })

  it('docente puede ver su propia corrección en borrador', () => {
    expect(puedeVerCorreccion({ id: 'doc-1', rol: 'DOCENTE' }, borrador)).toBe(true)
  })

  it('otro docente NO puede ver corrección en borrador ajena', () => {
    expect(puedeVerCorreccion({ id: 'doc-2', rol: 'DOCENTE' }, borrador)).toBe(false)
  })

  it('docente puede ver corrección aprobada de otro', () => {
    expect(puedeVerCorreccion({ id: 'doc-2', rol: 'DOCENTE' }, aprobada)).toBe(true)
  })

  it('docente puede ver su corrección en estado pendiente_revision', () => {
    expect(puedeVerCorreccion({ id: 'doc-1', rol: 'DOCENTE' }, pendiente)).toBe(true)
  })

  it('docente puede ver su corrección con requiere_cambios', () => {
    expect(puedeVerCorreccion({ id: 'doc-1', rol: 'DOCENTE' }, cambios)).toBe(true)
  })
})

describe('puedeEditarCorreccion', () => {
  const borrador = { estado: 'BORRADOR' as const, asignacion: { docenteId: 'doc-1' } }
  const cambios = { estado: 'REQUIERE_CAMBIOS' as const, asignacion: { docenteId: 'doc-1' } }
  const pendiente = { estado: 'PENDIENTE_REVISION' as const, asignacion: { docenteId: 'doc-1' } }
  const aprobada = { estado: 'APROBADA' as const, asignacion: { docenteId: 'doc-1' } }

  it('docente puede editar su corrección en borrador', () => {
    expect(puedeEditarCorreccion({ id: 'doc-1', rol: 'DOCENTE' }, borrador)).toBe(true)
  })

  it('docente puede editar su corrección con requiere_cambios', () => {
    expect(puedeEditarCorreccion({ id: 'doc-1', rol: 'DOCENTE' }, cambios)).toBe(true)
  })

  it('docente NO puede editar corrección en pendiente_revision', () => {
    expect(puedeEditarCorreccion({ id: 'doc-1', rol: 'DOCENTE' }, pendiente)).toBe(false)
  })

  it('docente NO puede editar corrección aprobada', () => {
    expect(puedeEditarCorreccion({ id: 'doc-1', rol: 'DOCENTE' }, aprobada)).toBe(false)
  })

  it('docente NO puede editar corrección ajena', () => {
    expect(puedeEditarCorreccion({ id: 'doc-2', rol: 'DOCENTE' }, borrador)).toBe(false)
  })

  it('admin puede editar cualquier corrección', () => {
    expect(puedeEditarCorreccion({ id: 'admin', rol: 'ADMIN' }, pendiente)).toBe(true)
  })
})
