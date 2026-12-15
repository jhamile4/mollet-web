const money = new Intl.NumberFormat('es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })

export const formatMoney = (value: number) => `S/ ${money.format(value)}`

export const signedMoney = (value: number, direction: 'IN' | 'OUT') =>
  `${direction === 'IN' ? '+' : '−'} ${formatMoney(value)}`

/** 19408291045218 -> "1940 8291 0452 18" */
export const formatAccount = (n: string) => n.replace(/(\d{4})(?=\d)/g, '$1 ')

export const maskAccount = (n?: string) => (n ? `Cuenta •••• ${n.slice(-4)}` : '')

const LIMA = 'America/Lima'
const dayKey = (d: Date) => d.toLocaleDateString('en-CA', { timeZone: LIMA })

export function isTodayInLima(iso: string) {
  return dayKey(new Date(iso)) === dayKey(new Date())
}

export function formatWhen(iso: string) {
  const d = new Date(iso)
  const time = d.toLocaleTimeString('es-PE', { timeZone: LIMA, hour: '2-digit', minute: '2-digit', hour12: false })
  const today = new Date()
  const yesterday = new Date(today.getTime() - 86_400_000)
  if (dayKey(d) === dayKey(today)) return `Hoy, ${time}`
  if (dayKey(d) === dayKey(yesterday)) return `Ayer, ${time}`
  const date = d.toLocaleDateString('es-PE', { timeZone: LIMA, day: 'numeric', month: 'short' }).replace('.', '')
  return `${date}, ${time}`
}

export function formatDateTime(iso: string) {
  return new Date(iso).toLocaleString('es-PE', {
    timeZone: LIMA, day: '2-digit', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit', hour12: false,
  })
}

export function movementLabel(m: { type: 'DEPOSIT' | 'TRANSFER'; direction: 'IN' | 'OUT' }) {
  if (m.type === 'DEPOSIT') return 'Recarga'
  return m.direction === 'IN' ? 'Transferencia recibida' : 'Transferencia enviada'
}
