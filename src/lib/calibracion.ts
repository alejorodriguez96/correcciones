export function calcularDesvio(puntaje: number, promedio: number | null): number {
  if (promedio === null) return 0
  return puntaje - promedio
}

export function estaFueraDeUmbral(
  puntaje: number,
  promedio: number | null,
  umbral: number
): boolean {
  if (promedio === null) return false
  return Math.abs(puntaje - promedio) > umbral
}
