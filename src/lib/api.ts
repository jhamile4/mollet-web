import type { Account, AdminAccount, AccountStatus, Movement, Page, TokenResponse } from './types'

const TOKEN_KEY = 'mollet.token'

export const tokenStore = {
  get: () => localStorage.getItem(TOKEN_KEY),
  set: (token: string) => localStorage.setItem(TOKEN_KEY, token),
  clear: () => localStorage.removeItem(TOKEN_KEY),
}

/** Error de la API en formato ProblemDetail (RFC 9457) con el campo extra "code". */
export class ApiError extends Error {
  readonly status: number
  readonly code: string
  readonly fieldErrors: Record<string, string>

  constructor(status: number, code: string, message: string, fieldErrors: Record<string, string> = {}) {
    super(message)
    this.status = status
    this.code = code
    this.fieldErrors = fieldErrors
  }
}

let onUnauthorized: () => void = () => {}
export function setUnauthorizedHandler(handler: () => void) {
  onUnauthorized = handler
}

async function request<T>(path: string, init: RequestInit = {}): Promise<{ data: T; headers: Headers }> {
  const headers = new Headers(init.headers)
  headers.set('Accept', 'application/json')
  if (init.body) headers.set('Content-Type', 'application/json')
  const token = tokenStore.get()
  if (token) headers.set('Authorization', `Bearer ${token}`)

  let res: Response
  try {
    res = await fetch(`/api/v1${path}`, { ...init, headers })
  } catch {
    throw new ApiError(0, 'NETWORK_ERROR', 'No pudimos conectar con Mollet. Revisa tu conexión e inténtalo otra vez.')
  }

  if (res.status === 401 && token) onUnauthorized()

  const text = await res.text()
  const body = text ? JSON.parse(text) : undefined
  if (!res.ok) {
    const errors: Record<string, string> = {}
    for (const e of (body?.errors ?? []) as { field?: string; message?: string }[]) {
      if (e.field) errors[e.field] = e.message ?? ''
    }
    throw new ApiError(res.status, body?.code ?? `HTTP_${res.status}`, body?.detail ?? body?.title ?? 'Ocurrió un error inesperado.', errors)
  }
  return { data: body as T, headers: res.headers }
}

export const api = {
  login: (email: string, password: string) =>
    request<TokenResponse>('/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) }).then((r) => r.data),

  register: (fullName: string, email: string, password: string) =>
    request<TokenResponse>('/auth/register', { method: 'POST', body: JSON.stringify({ fullName, email, password }) }).then((r) => r.data),

  myAccount: () => request<Account>('/accounts/me').then((r) => r.data),

  deposit: (amount: number) =>
    request<Movement>('/accounts/me/deposits', { method: 'POST', body: JSON.stringify({ amount }) }).then((r) => r.data),

  movements: (page = 0, size = 20) =>
    request<Page<Movement>>(`/accounts/me/movements?page=${page}&size=${size}`).then((r) => r.data),

  /**
   * La misma idempotencyKey debe reutilizarse si se reintenta la MISMA transferencia
   * (por ejemplo, tras un corte de red): la API devuelve la original y no cobra dos veces.
   */
  transfer: async (idempotencyKey: string, targetAccountNumber: string, amount: number, description?: string) => {
    const { data, headers } = await request<Movement>('/transfers', {
      method: 'POST',
      headers: { 'Idempotency-Key': idempotencyKey },
      body: JSON.stringify({ targetAccountNumber, amount, description: description || undefined }),
    })
    return { movement: data, replayed: headers.get('Idempotent-Replayed') === 'true' }
  },

  adminAccounts: (page = 0, size = 20, status?: AccountStatus) =>
    request<Page<AdminAccount>>(`/admin/accounts?page=${page}&size=${size}${status ? `&status=${status}` : ''}`).then((r) => r.data),

  setAccountStatus: (accountNumber: string, status: AccountStatus) =>
    request<AdminAccount>(`/admin/accounts/${accountNumber}/status`, { method: 'PATCH', body: JSON.stringify({ status }) }).then((r) => r.data),
}

/** Mensajes claros para los códigos de error de negocio de la API. */
export function friendlyError(err: unknown): { title: string; detail: string } {
  if (!(err instanceof ApiError)) return { title: 'Algo salió mal', detail: 'Inténtalo nuevamente en unos segundos.' }
  const map: Record<string, { title: string; detail: string }> = {
    INSUFFICIENT_FUNDS: { title: 'Saldo insuficiente', detail: 'No tienes saldo suficiente para esta transferencia. Recarga tu cuenta o ingresa un monto menor.' },
    DAILY_LIMIT_EXCEEDED: { title: 'Límite diario superado', detail: 'Con este monto superas tu límite diario de S/ 500. Podrás transferir nuevamente mañana.' },
    ACCOUNT_NOT_FOUND: { title: 'Cuenta no encontrada', detail: 'El número de cuenta destino no existe. Verifica los 14 dígitos.' },
    ACCOUNT_BLOCKED: { title: 'Cuenta bloqueada', detail: 'Una de las cuentas está bloqueada y no puede recibir ni enviar dinero.' },
    SAME_ACCOUNT_TRANSFER: { title: 'Misma cuenta', detail: 'No puedes transferirte a tu propia cuenta.' },
    DEPOSIT_LIMIT_EXCEEDED: { title: 'Monto de recarga excedido', detail: 'Cada recarga puede ser de hasta S/ 5 000.' },
    EMAIL_ALREADY_REGISTERED: { title: 'Correo ya registrado', detail: 'Ya existe una cuenta con este correo. Inicia sesión.' },
    INVALID_CREDENTIALS: { title: 'Datos incorrectos', detail: 'El correo o la contraseña no coinciden.' },
    IDEMPOTENCY_KEY_REUSED: { title: 'Operación duplicada', detail: 'Esta operación ya se procesó con otros datos. Vuelve a empezar la transferencia.' },
    NETWORK_ERROR: { title: 'Sin conexión', detail: err.message },
  }
  return map[err.code] ?? { title: 'No se pudo completar', detail: err.message }
}
