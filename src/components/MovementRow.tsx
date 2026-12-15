import type { Movement } from '../lib/types'
import { formatWhen, maskAccount, movementLabel, signedMoney } from '../lib/format'
import { ArrowDownIcon, ArrowUpIcon, PlusCircleIcon } from './icons'

export function MovementRow({ m }: { m: Movement }) {
  const incoming = m.direction === 'IN'
  const Icon = m.type === 'DEPOSIT' ? PlusCircleIcon : incoming ? ArrowDownIcon : ArrowUpIcon
  const title = m.type === 'DEPOSIT' ? 'Recarga de saldo' : m.description || maskAccount(m.counterpartAccount)
  const subtitle = m.type === 'TRANSFER' && m.description ? `${movementLabel(m)} · ${maskAccount(m.counterpartAccount)}` : movementLabel(m)

  return (
    <li className="flex items-center gap-3 px-4 py-3.5 md:px-5">
      <span className={`flex size-9 shrink-0 items-center justify-center rounded-full ${incoming ? 'bg-forest-50 text-forest-700' : 'bg-red-50 text-red-700'}`}>
        <Icon width={16} height={16} />
      </span>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-semibold">{title}</p>
        <p className="truncate text-xs text-muted">
          {formatWhen(m.createdAt)} · {subtitle}
        </p>
      </div>
      <span className={`tabular shrink-0 text-sm font-semibold ${incoming ? 'text-forest-700' : 'text-red-700'}`}>{signedMoney(m.amount, m.direction)}</span>
    </li>
  )
}
