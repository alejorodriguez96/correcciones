import { Badge } from '@/components/ui/badge'

type Estado =
  | 'BORRADOR'
  | 'PENDIENTE_REVISION'
  | 'APROBADA'
  | 'REQUIERE_CAMBIOS'
  | 'PENDIENTE'

const CONFIG: Record<
  Estado,
  { label: string; variant: 'default' | 'secondary' | 'outline' | 'destructive' }
> = {
  PENDIENTE: { label: 'Pendiente', variant: 'secondary' },
  BORRADOR: { label: 'Borrador', variant: 'outline' },
  PENDIENTE_REVISION: { label: 'En revisión', variant: 'default' },
  APROBADA: { label: 'Aprobada', variant: 'default' },
  REQUIERE_CAMBIOS: { label: 'Requiere cambios', variant: 'destructive' },
}

export function EstadoBadge({ estado }: { estado: Estado }) {
  const config = CONFIG[estado] ?? { label: estado, variant: 'secondary' as const }
  return <Badge variant={config.variant}>{config.label}</Badge>
}
