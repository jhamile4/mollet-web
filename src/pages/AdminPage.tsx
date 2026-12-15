import { useState } from 'react'
import { api, friendlyError } from '../lib/api'
import { formatAccount, formatMoney } from '../lib/format'
import type { AccountStatus, AdminAccount } from '../lib/types'
import { useAsync } from '../lib/useAsync'
import { Pager } from '../components/Pager'
import { Button, Card, ErrorBanner, PageHeader, Skeleton, StatusPill } from '../components/ui'

const FILTERS: { label: string; value?: AccountStatus }[] = [{ label: 'Todas' }, { label: 'Activas', value: 'ACTIVE' }, { label: 'Bloqueadas', value: 'BLOCKED' }]

export function AdminPage() {
  const [page, setPage] = useState(0)
  const [status, setStatus] = useState<AccountStatus | undefined>()
  const [busy, setBusy] = useState<string | null>(null)
  const [actionError, setActionError] = useState<{ title: string; detail: string } | null>(null)
  const { data, error, loading, reload } = useAsync(() => api.adminAccounts(page, 10, status), [page, status])

  async function toggle(a: AdminAccount) {
    const next: AccountStatus = a.status === 'ACTIVE' ? 'BLOCKED' : 'ACTIVE'
    if (next === 'BLOCKED' && !confirm(`¿Bloquear la cuenta de ${a.ownerName}? No podrá enviar ni recibir dinero.`)) return
    setBusy(a.accountNumber)
    setActionError(null)
    try {
      await api.setAccountStatus(a.accountNumber, next)
      await reload()
    } catch (err) {
      setActionError(friendlyError(err))
    } finally {
      setBusy(null)
    }
  }

  return (
    <>
      <PageHeader title="Panel de administrador" subtitle="Cuentas de Mollet: revisa saldos y bloquea o desbloquea cuentas." />
      <div className="mb-4 flex gap-2">
        {FILTERS.map((f) => (
          <button key={f.label} onClick={() => { setStatus(f.value); setPage(0) }} className={`rounded-full px-3.5 py-1.5 text-sm font-medium ${status === f.value ? 'bg-forest-700 text-white' : 'border border-line bg-white hover:bg-alabaster'}`}>
            {f.label}
          </button>
        ))}
      </div>
      {actionError && <div className="mb-4"><ErrorBanner {...actionError} /></div>}
      {error ? (
        <ErrorBanner {...friendlyError(error)} />
      ) : (
        <Card className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="border-b border-line bg-alabaster text-xs uppercase tracking-wide text-muted">
              <tr>
                <th className="px-5 py-3 font-semibold">Titular</th>
                <th className="px-5 py-3 font-semibold">N.º de cuenta</th>
                <th className="px-5 py-3 text-right font-semibold">Saldo</th>
                <th className="px-5 py-3 font-semibold">Estado</th>
                <th className="px-5 py-3 text-right font-semibold">Acción</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {loading
                ? Array.from({ length: 4 }, (_, i) => (
                    <tr key={i}><td colSpan={5} className="px-5 py-3"><Skeleton className="h-8" /></td></tr>
                  ))
                : data!.content.map((a) => (
                    <tr key={a.id}>
                      <td className="px-5 py-3">
                        <p className="font-semibold">{a.ownerName}</p>
                        <p className="text-xs text-muted">{a.ownerEmail}</p>
                      </td>
                      <td className="whitespace-nowrap px-5 py-3 font-mono">{formatAccount(a.accountNumber)}</td>
                      <td className="tabular whitespace-nowrap px-5 py-3 text-right font-semibold">{formatMoney(a.balance)}</td>
                      <td className="px-5 py-3"><StatusPill status={a.status} /></td>
                      <td className="px-5 py-3 text-right">
                        <Button variant={a.status === 'ACTIVE' ? 'danger' : 'secondary'} className="h-9 px-3.5 text-xs" loading={busy === a.accountNumber} onClick={() => toggle(a)}>
                          {a.status === 'ACTIVE' ? 'Bloquear' : 'Desbloquear'}
                        </Button>
                      </td>
                    </tr>
                  ))}
            </tbody>
          </table>
          {data && <Pager page={data.page} totalPages={data.totalPages} onChange={setPage} />}
        </Card>
      )}
    </>
  )
}
