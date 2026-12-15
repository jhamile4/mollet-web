/** Convierte "1,250.5" o "1250,50" en número; null si no es un monto válido con hasta 2 decimales. */
export function parseAmount(raw: string): number | null {
  const s = raw.trim().replace(/\s/g, '').replace(/,(?=\d{1,2}$)/, '.').replace(/,/g, '')
  if (!/^\d+(\.\d{1,2})?$/.test(s)) return null
  const n = Number(s)
  return n > 0 ? n : null
}
