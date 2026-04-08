'use client'

import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'

interface ItemRubrica {
  id: string
  titulo: string
  descripcion: string | null
  valor: number
}

interface ValorItem {
  itemRubricaId: string
  puntaje: number | null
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

      <div>
        <Label>
          Puntaje
          <span className="text-slate-400 font-normal ml-2 text-xs">
            (sugerido: {item.valor > 0 ? `+${item.valor}` : item.valor})
          </span>
        </Label>
        <Input
          type="number"
          step={1}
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
