import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { api, friendlyError } from '../lib/api'
import { parseAmount } from '../lib/amount'
import { formatMoney } from '../lib/format'
import type { Movement } from '../lib/types'
import { CheckIcon } from '../components/icons'
import { Button, Card, ErrorBanner, Field, PageHeader } from '../components/ui'

const MAX = 5000
const QUICK = [50, 100, 200, 500]

export function DepositPage() {
  const [raw, setRaw] = useState('')
  const [error, setError] = useState<{ title: string; detail: string } | null>(null)
  const [loading, setLoading] = useState(false)
  const [done, setDone] = useState<Movement | null>(null)

  const amount = parseAmount(raw)
  const localError = raw && amount === null ? 'Ingresa un monto válido (hasta 2 decimales).' : amount && amount > MAX ? `El máximo por recarga es ${formatMoney(MAX)}.` : undefined

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    if (!amount || localError) return
    setLoading(true)
    setError(null)
    try {
      setDone(await api.deposit(amount))
    } catch (err) {
      setError(friendlyError(err))
    } finally {
      setLoading(false)
    }
  }

  if (done) {
    return (
      <Card className="mx-auto max-w-md p-8 text-center">
        <span className="mx-auto flex size-14 items-center justify-center rounded-full bg-forest-50 text-forest-700"><CheckIcon width={28} height={28} /></span>
        <h1 className="mt-4 text-xl font-bold">Recarga exitosa</h1>
        <p className="tabular mt-2 text-3xl font-bold text-forest-700">{formatMoney(done.amount)}</p>
        <p className="mt-2 text-sm text-muted">El saldo ya está disponible en tu cuenta.</p>
        <div className="mt-6 grid grid-cols-2 gap-3">
          <Button variant="secondary" onClick={() => { setDone(null); setRaw('') }}>Otra recarga</Button>
          <Link to="/" className="inline-flex h-11 items-center justify-center rounded-xl bg-forest-700 text-sm font-semibold text-white hover:bg-forest-800">Ir al panel</Link>
        </div>
      </Card>
    )
  }

  return (
    <>
      <PageHeader title="Recargar saldo" subtitle={`Agrega dinero a tu billetera. Máximo ${formatMoney(MAX)} por recarga.`} />
      <Card className="max-w-lg p-5 md:p-6">
        <form onSubmit={onSubmit} className="space-y-5" noValidate>
          <Field label="Monto a recargar (S/)" inputMode="decimal" placeholder="0.00" value={raw} onChange={(e) => setRaw(e.target.value)} error={localError} className="tabular text-lg" autoFocus />
          <div className="flex flex-wrap gap-2">
            {QUICK.map((q) => (
              <button key={q} type="button" onClick={() => setRaw(String(q))} className="tabular rounded-full border border-line bg-white px-3.5 py-1.5 text-sm font-medium hover:border-forest-600 hover:text-forest-700">
                {formatMoney(q)}
              </button>
            ))}
          </div>
          {error && <ErrorBanner {...error} />}
          <Button type="submit" className="w-full" loading={loading} disabled={!amount || !!localError}>
            Recargar {amount && !localError ? formatMoney(amount) : ''}
          </Button>
        </form>
      </Card>
    </>
  )
}
