type UsuarioSesion = { id: string; rol: string }

type CorreccionConAsignacion = {
  estado: 'BORRADOR' | 'PENDIENTE_REVISION' | 'APROBADA' | 'REQUIERE_CAMBIOS'
  asignacion: { docenteId: string }
}

export function esAdmin(usuario: UsuarioSesion): boolean {
  return usuario.rol === 'ADMIN'
}

export function esRevisorDeSemana(
  usuario: UsuarioSesion,
  revisorId: string | null
): boolean {
  return usuario.id === revisorId
}

export function puedeVerCorreccion(
  usuario: UsuarioSesion,
  correccion: CorreccionConAsignacion
): boolean {
  if (esAdmin(usuario)) return true
  if (correccion.estado === 'APROBADA') return true
  return correccion.asignacion.docenteId === usuario.id
}

export function puedeEditarCorreccion(
  usuario: UsuarioSesion,
  correccion: CorreccionConAsignacion
): boolean {
  if (esAdmin(usuario)) return true
  if (correccion.asignacion.docenteId !== usuario.id) return false
  return (
    correccion.estado === 'BORRADOR' || correccion.estado === 'REQUIERE_CAMBIOS'
  )
}
