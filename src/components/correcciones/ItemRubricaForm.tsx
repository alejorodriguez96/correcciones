'use client'

import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

interface ItemRubrica {
  id: string
  titulo: string
  descripcion: string | null
  tipo: 'NUMERICO' | 'CUALITATIVO'
  puntajeMaximo: number | null
  opcionesCualitativas: string[]
}

interface ValorItem {
  itemRubricaId: string
  puntaje: number | null
  valorCualitativo: string | null
  comentario: string | null
}

interface Props {
  item: ItemRubrica
  valor: ValorItem
  onChange: (valor: ValorItem) => void
  readonly?: boolean
}

export function ItemRubricaForm({ item, valor, onChange, readonly = false }: Props) {
  return (
    <div className="border rounded-lg p-4 space-y-3 bg-white">
      <div>
        <h3 className="font-medium text-slate-900">{item.titulo}</h3>
        {item.descripcion && (
          <p className="text-sm text-slate-500 mt-1">{item.descripcion}</p>
        )}
      </div>

      {item.tipo === 'NUMERICO' ? (
        <div>
          <Label>
            Puntaje
            {item.puntajeMaximo !== null && (
              <span className="text-slate-400 font-normal"> (máx: {item.puntajeMaximo})</span>
            )}
          </Label>
          <Input
            type="number"
            min={0}
            max={item.puntajeMaximo ?? undefined}
            step={0.5}
            value={valor.puntaje ?? ''}
            onChange={(e) =>
              onChange({
                ...valor,
                puntaje: e.target.value !== '' ? Number(e.target.value) : null,
              })
            }
            disabled={readonly}
            className="mt-1 w-32"
          />
        </div>
      ) : (
        <div>
          <Label>Valoración</Label>
          <Select
            value={valor.valorCualitativo ?? ''}
            onValueChange={(v) => onChange({ ...valor, valorCualitativo: v })}
            disabled={readonly}
          >
            <SelectTrigger className="mt-1 w-48">
              <SelectValue placeholder="Seleccionar..." />
            </SelectTrigger>
            <SelectContent>
              {item.opcionesCualitativas.map((op) => (
                <SelectItem key={op} value={op}>
                  {op}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      )}

      <div>
        <Label>Comentario (opcional)</Label>
        <Textarea
          value={valor.comentario ?? ''}
          onChange={(e) => onChange({ ...valor, comentario: e.target.value || null })}
          disabled={readonly}
          placeholder="Observación sobre este ítem..."
          rows={2}
          className="mt-1"
        />
      </div>
    </div>
  )
}
