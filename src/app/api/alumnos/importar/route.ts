import { NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

interface FilaCSV {
  nombre: string
  legajo: string
  email?: string
}

function parsearCSV(texto: string): FilaCSV[] {
  const lineas = texto.split('\n').filter((l) => l.trim())
  const encabezado = lineas[0].toLowerCase().split(',').map((h) => h.trim())

  const idxNombre = encabezado.indexOf('nombre')
  const idxLegajo = encabezado.indexOf('legajo')
  const idxEmail = encabezado.indexOf('email')

  if (idxNombre === -1 || idxLegajo === -1) {
    throw new Error('El CSV debe tener columnas: nombre, legajo (email opcional)')
  }

  return lineas.slice(1).map((linea) => {
    const celdas = linea.split(',').map((c) => c.trim())
    return {
      nombre: celdas[idxNombre],
      legajo: celdas[idxLegajo],
      email: idxEmail !== -1 ? celdas[idxEmail] : undefined,
    }
  })
}

export async function POST(request: Request) {
  const session = await auth()
  if (!session || session.user.rol !== 'ADMIN') {
    return NextResponse.json({ error: 'No autorizado' }, { status: 403 })
  }

  const formData = await request.formData()
  const archivo = formData.get('archivo') as File

  if (!archivo) {
    return NextResponse.json({ error: 'No se recibió archivo' }, { status: 400 })
  }

  const texto = await archivo.text()
  let filas: FilaCSV[]

  try {
    filas = parsearCSV(texto)
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 400 })
  }

  const creados = []
  const errores = []

  for (const fila of filas) {
    if (!fila.nombre || !fila.legajo) {
      errores.push(`Fila inválida: nombre="${fila.nombre}" legajo="${fila.legajo}"`)
      continue
    }
    try {
      const alumno = await prisma.alumno.upsert({
        where: { legajo: fila.legajo },
        update: { nombre: fila.nombre, email: fila.email },
        create: { nombre: fila.nombre, legajo: fila.legajo, email: fila.email },
      })
      creados.push(alumno.legajo)
    } catch {
      errores.push(`Error al procesar legajo ${fila.legajo}`)
    }
  }

  return NextResponse.json({ creados: creados.length, errores })
}
