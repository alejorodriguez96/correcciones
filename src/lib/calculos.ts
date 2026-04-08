export function calcularNotaCalculada(puntajes: (number | null)[]): number | null {
  const validos = puntajes.filter((p): p is number => p !== null)
  if (validos.length === 0) return null
  return Math.max(0, validos.reduce((acc, p) => acc + p, 0))
}
