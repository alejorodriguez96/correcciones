'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'

export function IniciarCorreccionButton({ asignacionId }: { asignacionId: string }) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)

  async function iniciar() {
    setLoading(true)
    const res = await fetch(`/api/correcciones/${asignacionId}`, { method: 'POST' })
    if (res.ok) {
      const correccion = await res.json()
      router.push(`/correccion/${correccion.id}`)
    }
    setLoading(false)
  }

  return (
    <Button size="sm" onClick={iniciar} disabled={loading}>
      {loading ? '...' : 'Iniciar'}
    </Button>
  )
}
