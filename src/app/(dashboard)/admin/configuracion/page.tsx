import { prisma } from '@/lib/prisma'
import { ConfiguracionPanel } from '@/components/admin/ConfiguracionPanel'

export default async function AdminConfiguracionPage() {
  const config = await prisma.configuracion.findUnique({
    where: { clave: 'umbral_desvio_calibracion' },
  })
  const umbralDesvio = config ? Number(config.valor) : 1.5

  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-900 mb-6">Configuración</h1>
      <ConfiguracionPanel umbralDesvio={umbralDesvio} />
    </div>
  )
}
