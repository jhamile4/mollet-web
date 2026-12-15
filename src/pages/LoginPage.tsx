import { useState, type FormEvent } from 'react'
import { Navigate } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'
import { ApiError, friendlyError } from '../lib/api'
import { Logo } from '../components/icons'
import { Button, ErrorBanner, Field } from '../components/ui'

export function LoginPage() {
  const { session, login, register } = useAuth()
  const [mode, setMode] = useState<'login' | 'register'>('login')
  const [form, setForm] = useState({ fullName: '', email: '', password: '' })
  const [error, setError] = useState<unknown>(null)
  const [loading, setLoading] = useState(false)

  if (session) return <Navigate to="/" replace />

  const fieldErrors = error instanceof ApiError ? error.fieldErrors : {}
  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) => setForm({ ...form, [k]: e.target.value })

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    setError(null)
    setLoading(true)
    try {
      if (mode === 'login') await login(form.email, form.password)
      else await register(form.fullName, form.email, form.password)
    } catch (err) {
      setError(err)
    } finally {
      setLoading(false)
    }
  }

  const banner = error && !(error instanceof ApiError && error.code === 'VALIDATION_ERROR') ? friendlyError(error) : null

  return (
    <div className="grid min-h-dvh md:grid-cols-2">
      <div className="hidden flex-col justify-between bg-forest-800 p-12 text-white md:flex">
        <div className="flex items-center gap-3">
          <Logo className="bg-white/15" />
          <span className="text-lg font-bold">Mollet</span>
        </div>
        <div>
          <p className="text-4xl font-bold leading-tight tracking-tight">Tu dinero en soles,<br />seguro y al instante.</p>
          <p className="mt-4 max-w-sm text-forest-100">Recarga, transfiere a otras cuentas Mollet y revisa cada movimiento. Sin cobros duplicados, aunque se corte tu conexión.</p>
        </div>
        <p className="text-xs text-forest-200">Proyecto de portafolio · API en Spring Boot</p>
      </div>

      <div className="flex items-center justify-center px-5 py-10">
        <div className="w-full max-w-sm">
          <div className="mb-8 flex flex-col items-center text-center md:hidden">
            <Logo className="size-12" />
            <p className="mt-3 text-xl font-bold">Mollet</p>
          </div>

          <div className="mb-6 grid grid-cols-2 rounded-xl bg-line/60 p-1 text-sm font-semibold">
            {(['login', 'register'] as const).map((m) => (
              <button key={m} type="button" onClick={() => { setMode(m); setError(null) }} className={`rounded-lg py-2 transition ${mode === m ? 'bg-white shadow-sm' : 'text-muted'}`}>
                {m === 'login' ? 'Iniciar sesión' : 'Crear cuenta'}
              </button>
            ))}
          </div>

          <h1 className="text-2xl font-bold tracking-tight">{mode === 'login' ? 'Bienvenida de vuelta' : 'Abre tu cuenta Mollet'}</h1>
          <p className="mt-1 text-sm text-muted">{mode === 'login' ? 'Ingresa con tu correo y contraseña.' : 'Tu cuenta en soles se crea al instante.'}</p>

          <form onSubmit={onSubmit} className="mt-6 space-y-4" noValidate>
            {mode === 'register' && (
              <Field label="Nombre completo" autoComplete="name" value={form.fullName} onChange={set('fullName')} error={fieldErrors.fullName} required />
            )}
            <Field label="Correo electrónico" type="email" autoComplete="email" value={form.email} onChange={set('email')} error={fieldErrors.email} required />
            <Field
              label="Contraseña"
              type="password"
              autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
              value={form.password}
              onChange={set('password')}
              error={fieldErrors.password}
              hint={mode === 'register' ? 'Mínimo 8 caracteres.' : undefined}
              required
            />
            {banner && <ErrorBanner {...banner} />}
            <Button type="submit" loading={loading} className="w-full">
              {mode === 'login' ? 'Ingresar' : 'Crear cuenta'}
            </Button>
          </form>
        </div>
      </div>
    </div>
  )
}
