import { describe, it, expect } from 'vitest'
import { parseCanvasStudents } from '@/lib/canvas'

describe('parseCanvasStudents', () => {
  it('maps canvas fields to internal format', () => {
    const raw = [
      { id: 101, name: 'Ana García', login_id: 'ana@uni.edu' },
      { id: 102, name: 'Luis Pérez', login_id: 'luis@uni.edu' },
    ]
    const result = parseCanvasStudents(raw)
    expect(result).toEqual([
      { canvasId: '101', nombre: 'Ana García', email: 'ana@uni.edu' },
      { canvasId: '102', nombre: 'Luis Pérez', email: 'luis@uni.edu' },
    ])
  })

  it('handles missing login_id as null email', () => {
    const raw = [{ id: 99, name: 'Sin Email' }]
    const result = parseCanvasStudents(raw)
    expect(result).toEqual([{ canvasId: '99', nombre: 'Sin Email', email: null }])
  })

  it('filters out entries with no id or name', () => {
    const raw = [
      { id: 1, name: 'Válido', login_id: 'v@uni.edu' },
      { name: 'Sin ID' },
      { id: 2 },
    ]
    const result = parseCanvasStudents(raw)
    expect(result).toHaveLength(1)
    expect(result[0].canvasId).toBe('1')
  })
})
