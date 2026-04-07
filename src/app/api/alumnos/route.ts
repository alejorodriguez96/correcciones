import { NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function GET() {
  const session = await auth()
  if (!session) return NextResponse.json({ error: 'No autorizado' }, { status: 403 })

  const alumnos = await prisma.alumno.findMany({
    where: { activo: true },
    orderBy: { nombre: 'asc' },
  })

  return NextResponse.json(alumnos)
}

export async function POST(request: Request) {
  const session = await auth()
  if (!session || session.user.rol !== 'ADMIN') {
    return NextResponse.json({ error: 'No autorizado' }, { status: 403 })
  }

  const body = await request.json()
  const { nombre, legajo, email } = body

  if (!nombre || !legajo) {
    return NextResponse.json({ error: 'Nombre y legajo son requeridos' }, { status: 400 })
  }

  const existe = await prisma.alumno.findUnique({ where: { legajo } })
  if (existe) {
    return NextResponse.json({ error: 'El legajo ya existe' }, { status: 409 })
  }

  const alumno = await prisma.alumno.create({ data: { nombre, legajo, email } })
  return NextResponse.json(alumno, { status: 201 })
}
