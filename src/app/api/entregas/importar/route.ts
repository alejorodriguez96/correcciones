import { NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

interface FilaCSV {
  legajo: string
  tp_id: string
  url_mr: string
}

function parsearCSV(texto: string): FilaCSV[] {
  const lineas = texto.split('\n').filter((l) => l.trim())
  const encabezado = lineas[0].toLowerCase().split(',').map((h) => h.trim())

  const idxLegajo = encabezado.indexOf('legajo')
  const idxTp = encabezado.indexOf('tp_id')
  const idxUrl = encabezado.indexOf('url_mr')

  if (idxLegajo === -1 || idxTp === -1 || idxUrl === -1) {
    throw new Error('El CSV debe tener columnas: legajo, tp_id, url_mr')
  }

  return lineas.slice(1).map((linea) => {
    const celdas = linea.split(',').map((c) => c.trim())
    return {
      legajo: celdas[idxLegajo],
      tp_id: celdas[idxTp],
      url_mr: celdas[idxUrl],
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
    const alumno = await prisma.alumno.findUnique({ where: { legajo: fila.legajo } })
    const tp = await prisma.tP.findUnique({ where: { id: fila.tp_id } })

    if (!alumno) {
      errores.push(`Legajo no encontrado: ${fila.legajo}`)
      continue
    }
    if (!tp) {
      errores.push(`TP no encontrado: ${fila.tp_id}`)
      continue
    }

    try {
      const entrega = await prisma.entrega.create({
        data: { alumnoId: alumno.id, tpId: tp.id, urlMr: fila.url_mr },
      })
      creados.push(entrega.id)
    } catch {
      errores.push(`Error al crear entrega para ${fila.legajo}`)
    }
  }

  return NextResponse.json({ creadas: creados.length, errores })
}
