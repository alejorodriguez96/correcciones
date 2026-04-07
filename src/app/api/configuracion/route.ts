import { NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

const UMBRAL_DEFAULT = 2

export async function GET() {
  const session = await auth()
  if (!session) return NextResponse.json({ error: 'No autorizado' }, { status: 403 })

  const config = await prisma.configuracion.findMany()
  const mapa = Object.fromEntries(config.map((c) => [c.clave, c.valor]))

  return NextResponse.json({
    umbralDesvioCalibacion: Number(mapa['umbral_desvio_calibracion'] ?? UMBRAL_DEFAULT),
  })
}

export async function PATCH(request: Request) {
  const session = await auth()
  if (!session || session.user.rol !== 'ADMIN') {
    return NextResponse.json({ error: 'No autorizado' }, { status: 403 })
  }

  const body = await request.json()

  if (body.umbralDesvioCalibacion !== undefined) {
    await prisma.configuracion.upsert({
      where: { clave: 'umbral_desvio_calibracion' },
      update: { valor: String(body.umbralDesvioCalibacion) },
      create: { clave: 'umbral_desvio_calibracion', valor: String(body.umbralDesvioCalibacion) },
    })
  }

  return NextResponse.json({ ok: true })
}
