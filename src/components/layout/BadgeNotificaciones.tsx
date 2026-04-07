'use client'

import { useEffect, useState } from 'react'

export function BadgeNotificaciones() {
  const [cantidad, setCantidad] = useState(0)

  useEffect(() => {
    fetch('/api/notificaciones')
      .then((r) => r.json())
      .then((data) => setCantidad(data.cantidad ?? 0))
      .catch(() => {})
  }, [])

  if (cantidad === 0) return null

  return (
    <span className="ml-1 inline-flex items-center justify-center rounded-full bg-red-500 text-white text-xs font-bold px-1.5 py-0.5 min-w-[18px]">
      {cantidad}
    </span>
  )
}
