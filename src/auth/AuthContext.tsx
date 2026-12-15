import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { api, setUnauthorizedHandler, tokenStore } from '../lib/api'

interface Session {
  email: string
  roles: string[]
  expiresAt: number
}

interface AuthValue {
  session: Session | null
  isAdmin: boolean
  login: (email: string, password: string) => Promise<void>
  register: (fullName: string, email: string, password: string) => Promise<void>
  logout: () => void
}

const AuthContext = createContext<AuthValue | null>(null)

function decode(token: string): Session | null {
  try {
    const payload = JSON.parse(atob(token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')))
    const session = { email: payload.email as string, roles: (payload.roles ?? []) as string[], expiresAt: payload.exp * 1000 }
    return session.expiresAt > Date.now() ? session : null
  } catch {
    return null
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(() => {
    const token = tokenStore.get()
    return token ? decode(token) : null
  })

  const logout = useCallback(() => {
    tokenStore.clear()
    setSession(null)
  }, [])

  useEffect(() => {
    setUnauthorizedHandler(logout)
    if (!session) tokenStore.clear()
  }, [logout, session])

  const start = (token: string) => {
    tokenStore.set(token)
    setSession(decode(token))
  }

  const value = useMemo<AuthValue>(
    () => ({
      session,
      isAdmin: session?.roles.includes('ADMIN') ?? false,
      login: async (email, password) => start((await api.login(email, password)).accessToken),
      register: async (fullName, email, password) => start((await api.register(fullName, email, password)).accessToken),
      logout,
    }),
    [session, logout],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

// oxlint-disable-next-line react/only-export-components
export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth debe usarse dentro de AuthProvider')
  return ctx
}
