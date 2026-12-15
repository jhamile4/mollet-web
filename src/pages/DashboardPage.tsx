import { Link } from 'react-router-dom'
import { api, friendlyError } from '../lib/api'
import { formatAccount, formatMoney, isTodayInLima } from '../lib/format'
import { useAsync } from '../lib/useAsync'
import { MovementRow } from '../components/MovementRow'
import { GaugeIcon, PlusCircleIcon, SendIcon } from '../components/icons'
import { Card, CopyButton, ErrorBanner, PageHeader, Skeleton, StatusPill } from '../components/ui'

export function DashboardPage() {
  const { data, error, loading } = useAsync(async () => {
    const [account, movements] = await Promise.all([api.myAccount(), api.movements(0, 100)])
    // La API no expone el acumulado del día: lo calculamos con las transferencias enviadas hoy (hora de Lima).
    const usedToday = movements.content
      .filter((m) => m.type === 'TRANSFER' && m.direction === 'OUT' && isTodayInLima(m.createdAt))
      .reduce((sum, m) => sum + m.amount, 0)
    return { account, recent: movements.content.slice(0, 5), usedToday }
  })

  if (error) return <ErrorBanner {...friendlyError(error)} />

  const account = data?.account
  const pct = account ? Math.min(100, Math.round((data.usedToday / account.dailyLimit) * 100)) : 0

  return (
    <>
      <PageHeader
        title="Panel principal"
        subtitle="Resumen de tu billetera en soles (S/) y actividad reciente."
        action={account && <span className="hidden md:block"><StatusPill status={account.status} /></span>}
      />

      <div className="grid gap-5 lg:grid-cols-[1.15fr_1fr]">
        <div className="space-y-5">
          <Card className="p-5 md:p-6">
            <p className="text-xs font-medium text-muted">Saldo disponible</p>
            {loading || !account ? <Skeleton className="mt-2 h-11 w-56" /> : <p className="tabular mt-1 text-4xl font-bold tracking-tight md:text-[44px]">{formatMoney(account.balance)}</p>}

            <div className="mt-5 flex items-center justify-between gap-3 rounded-xl border border-line bg-alabaster p-3.5">
              <div className="min-w-0">
                <p className="text-xs text-muted">Número de cuenta Mollet (14 dígitos)</p>
                {account ? <p className="mt-1 font-mono text-[15px] tracking-wide">{formatAccount(account.accountNumber)}</p> : <Skeleton className="mt-1.5 h-5 w-44" />}
              </div>
              {account && <CopyButton value={account.accountNumber} />}
            </div>

            <div className="mt-5 grid grid-cols-2 gap-3">
              <Link to="/recargar" className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-line bg-white text-sm font-semibold hover:bg-alabaster">
                <PlusCircleIcon width={16} height={16} /> Recargar
              </Link>
              <Link to="/transferir" className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-forest-700 text-sm font-semibold text-white hover:bg-forest-800">
                <SendIcon width={16} height={16} /> Transferir
              </Link>
            </div>
          </Card>

          <Card className="p-5 md:p-6">
            <div className="flex items-center justify-between">
              <p className="flex items-center gap-2 font-semibold"><GaugeIcon className="shrink-0" /> Límite diario</p>
              <p className="tabular whitespace-nowrap text-sm font-semibold">{account ? formatMoney(account.dailyLimit) : '—'}</p>
            </div>
            <div className="mt-3 h-2.5 overflow-hidden rounded-full bg-line">
              <div className="h-full rounded-full bg-forest-700 transition-all" style={{ width: `${pct}%` }} />
            </div>
            <div className="tabular mt-2 flex justify-between text-xs text-muted">
              <span>Usado hoy: <b className="text-ink">{data ? formatMoney(data.usedToday) : '—'}</b> ({pct}%)</span>
              <span>Disponible: {account && data ? formatMoney(Math.max(0, account.dailyLimit - data.usedToday)) : '—'}</span>
            </div>
          </Card>
        </div>

        <Card className="self-start overflow-hidden">
          <div className="flex items-center justify-between border-b border-line px-4 py-4 md:px-5">
            <h2 className="font-semibold">Últimos movimientos</h2>
            <Link to="/movimientos" className="text-sm font-semibold text-forest-700 hover:underline">Ver todos</Link>
          </div>
          {loading ? (
            <div className="space-y-3 p-5">{[0, 1, 2].map((i) => <Skeleton key={i} className="h-10" />)}</div>
          ) : data!.recent.length === 0 ? (
            <p className="px-5 py-10 text-center text-sm text-muted">Aún no tienes movimientos. Empieza con una recarga.</p>
          ) : (
            <ul className="divide-y divide-line">{data!.recent.map((m) => <MovementRow key={m.id} m={m} />)}</ul>
          )}
        </Card>
      </div>
    </>
  )
}
