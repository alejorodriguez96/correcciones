'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { generarTextoMarkdown } from '@/lib/markdown'

interface Props {
  tp: { titulo: string; tipoEvaluacion: 'NUMERICA' | 'CUALITATIVA' | 'MIXTA' }
  alumno: { nombre: string; legajo: string }
  correccion: {
    comentarioGeneral: string | null
    notaFinal: number | null
    items: Array<{
      itemRubrica: { titulo: string; tipo: 'NUMERICO' | 'CUALITATIVO' }
      puntaje: number | null
      puntajeMaximo: number | null
      comentario: string | null
    }>
  }
}

export function TextoMarkdown({ tp, alumno, correccion }: Props) {
  const [copiado, setCopiado] = useState(false)
  const texto = generarTextoMarkdown({ tp, alumno, correccion })

  async function copiar() {
    await navigator.clipboard.writeText(texto)
    setCopiado(true)
    setTimeout(() => setCopiado(false), 2000)
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="font-medium text-slate-700">Texto para GitLab (Markdown)</h3>
        <Button onClick={copiar} variant="outline" size="sm">
          {copiado ? '✓ Copiado' : 'Copiar'}
        </Button>
      </div>
      <pre className="bg-slate-50 border rounded p-4 text-sm whitespace-pre-wrap font-mono text-slate-700 max-h-64 overflow-y-auto">
        {texto}
      </pre>
    </div>
  )
}
