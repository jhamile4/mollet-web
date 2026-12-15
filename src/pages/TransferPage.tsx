import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { api, ApiError, friendlyError } from '../lib/api'
import { parseAmount } from '../lib/amount'
import { formatAccount, formatDateTime, formatMoney } from '../lib/format'
import type { Movement } from '../lib/types'
import { CheckIcon } from '../components/icons'
import { Button, Card, ErrorBanner, Field, PageHeader } from '../components/ui'

type Step = 'form' | 'confirm' | 'done'

export function TransferPage() {
  const [step, setStep] = useState<Step>('form')
  const [target, setTarget] = useState('')
  const [raw, setRaw] = useState('')
  const [description, setDescription] = useState('')
  const [touched, setTouched] = useState(false)
  // Una clave por intento de transferencia: si se reintenta (p. ej. corte de red), la API no cobra dos veces.
  const [idempotencyKey, setIdempotencyKey] = useState(() => crypto.randomUUID())
  const [error, setError] = useState<{ title: string; detail: string } | null>(null)
  const [loading, setLoading] = useState(false)
  const [receipt, setReceipt] = useState<{ movement: Movement; replayed: boolean } | null>(null)

  const digits = target.replace(/\D/g, '')
  const amount = parseAmount(raw)
  const targetError = touched && digits.length !== 14 ? 'El número de cuenta debe tener 14 dígitos.' : undefined
  const amountError = touched && amount === null ? 'Ingresa un monto válido (hasta 2 decimales).' : undefined

  function onReview(e: FormEvent) {
    e.preventDefault()
    setTouched(true)
    if (digits.length === 14 && amount) {
      setError(null)
      setStep('confirm')
    }
  }

  async function onConfirm() {
    setLoading(true)
    setError(null)
    try {
      setReceipt(await api.transfer(idempotencyKey, digits, amount!, description.trim()))
      setStep('done')
    } catch (err) {
      setError(friendlyError(err))
      // Un error de negocio es definitivo: el próximo intento es una transferencia nueva.
      // Un error de red no: se reintenta con la MISMA clave.
      if (err instanceof ApiError && err.status !== 0) setIdempotencyKey(crypto.randomUUID())
    } finally {
      setLoading(false)
    }
  }

  function reset() {
    setStep('form'); setTarget(''); setRaw(''); setDescription(''); setTouched(false); setReceipt(null); setError(null)
    setIdempotencyKey(crypto.randomUUID())
  }

  if (step === 'done' && receipt) {
    const m = receipt.movement
    return (
      <Card className="mx-auto max-w-md p-6 md:p-8">
        <div className="text-center">
          <span className="mx-auto flex size-14 items-center justify-center rounded-full bg-forest-50 text-forest-700"><CheckIcon width={28} height={28} /></span>
          <h1 className="mt-4 text-xl font-bold">Transferencia realizada</h1>
          <p className="tabular mt-2 text-3xl font-bold">{formatMoney(m.amount)}</p>
        </div>
        <dl className="mt-6 space-y-3 rounded-xl border border-line bg-alabaster p-4 text-sm">
          <Row label="Cuenta destino" value={<span className="font-mono">{formatAccount(m.counterpartAccount ?? digits)}</span>} />
          {m.description && <Row label="Descripción" value={m.description} />}
          <Row label="Fecha" value={formatDateTime(m.createdAt)} />
          <Row label="N.º de operación" value={<span className="font-mono">{String(m.id).padStart(8, '0')}</span>} />
        </dl>
        {receipt.replayed && <p className="mt-3 text-center text-xs text-muted">Esta operación ya se había procesado; no se cobró dos veces.</p>}
        <div className="mt-6 grid grid-cols-2 gap-3">
          <Button variant="secondary" onClick={reset}>Nueva transferencia</Button>
          <Link to="/" className="inline-flex h-11 items-center justify-center rounded-xl bg-forest-700 text-sm font-semibold text-white hover:bg-forest-800">Ir al panel</Link>
        </div>
      </Card>
    )
  }

  if (step === 'confirm') {
    return (
      <>
        <PageHeader title="Confirma tu transferencia" subtitle="Revisa los datos antes de enviar. Esta operación no se puede deshacer." />
        <Card className="max-w-lg p-5 md:p-6">
          <p className="text-xs text-muted">Vas a enviar</p>
          <p className="tabular text-4xl font-bold tracking-tight">{formatMoney(amount!)}</p>
          <dl className="mt-5 space-y-3 rounded-xl border border-line bg-alabaster p-4 text-sm">
            <Row label="A la cuenta" value={<span className="font-mono">{formatAccount(digits)}</span>} />
            {description.trim() && <Row label="Descripción" value={description.trim()} />}
          </dl>
          {error && <div className="mt-4"><ErrorBanner {...error} /></div>}
          <div className="mt-6 grid grid-cols-2 gap-3">
            <Button variant="secondary" onClick={() => { setStep('form'); setError(null) }} disabled={loading}>Editar</Button>
            <Button onClick={onConfirm} loading={loading}>Confirmar</Button>
          </div>
        </Card>
      </>
    )
  }

  return (
    <>
      <PageHeader title="Transferir" subtitle="Envía soles a otra cuenta Mollet. Límite diario: S/ 500." />
      <Card className="max-w-lg p-5 md:p-6">
        <form onSubmit={onReview} className="space-y-4" noValidate>
          <Field label="Cuenta destino (14 dígitos)" inputMode="numeric" placeholder="0000 0000 0000 00" value={formatAccount(digits)} onChange={(e) => setTarget(e.target.value.replace(/\D/g, '').slice(0, 14))} error={targetError} className="font-mono" autoFocus />
          <Field label="Monto (S/)" inputMode="decimal" placeholder="0.00" value={raw} onChange={(e) => setRaw(e.target.value)} error={amountError} className="tabular" />
          <Field label="Descripción (opcional)" maxLength={140} placeholder="Ej. Pago del almuerzo" value={description} onChange={(e) => setDescription(e.target.value)} />
          <Button type="submit" className="w-full">Continuar</Button>
        </form>
      </Card>
    </>
  )
}

function Row({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex justify-between gap-4">
      <dt className="text-muted">{label}</dt>
      <dd className="text-right font-medium">{value}</dd>
    </div>
  )
}
