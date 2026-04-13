export interface CanvasStudent {
  canvasId: string
  nombre: string
  email: string | null
}

export interface RawCanvasUser {
  id?: number
  name?: string
  login_id?: string
}

export function parseCanvasStudents(raw: RawCanvasUser[]): CanvasStudent[] {
  return raw
    .filter((u) => u.id != null && u.name != null)
    .map((u) => ({
      canvasId: String(u.id!),
      nombre: u.name!,
      email: u.login_id ?? null,
    }))
}

export async function fetchCanvasStudents(): Promise<CanvasStudent[]> {
  const baseUrl = process.env.CANVAS_API_URL?.trim().replace(/\/api\/v1\/?$/, '')
  const token = (process.env.CANVAS_API_TOKEN ?? process.env.CANVAS_API_KEY)?.trim()
  const courseId = process.env.CANVAS_COURSE_ID?.trim()

  if (!baseUrl || !token || !courseId) {
    throw new Error('CANVAS_API_URL, CANVAS_API_KEY y CANVAS_COURSE_ID son requeridos')
  }

  const allStudents: CanvasStudent[] = []
  let url: string | null =
    `${baseUrl}/api/v1/courses/${courseId}/students?per_page=100`

  while (url) {
    const res: Response = await fetch(url, {
      headers: { Authorization: `Bearer ${token}` },
    })

    if (!res.ok) {
      const text = await res.text()
      throw new Error(`Canvas API error ${res.status}: ${text}`)
    }

    const data: RawCanvasUser[] = await res.json()
    allStudents.push(...parseCanvasStudents(data))

    // Handle pagination via Link header
    const linkHeader: string = res.headers.get('Link') ?? ''
    const nextMatch: RegExpMatchArray | null = linkHeader.match(/<([^>]+)>;\s*rel="next"/)
    url = nextMatch ? nextMatch[1] : null
  }

  return allStudents
}
