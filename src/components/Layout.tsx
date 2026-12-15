import { NavLink, Outlet } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'
import { HomeIcon, ListIcon, Logo, LogoutIcon, PlusCircleIcon, SendIcon, ShieldIcon } from './icons'

const userLinks = [
  { to: '/', label: 'Panel principal', short: 'Inicio', icon: HomeIcon, end: true },
  { to: '/recargar', label: 'Recargar saldo', short: 'Recargar', icon: PlusCircleIcon },
  { to: '/transferir', label: 'Transferir', short: 'Transferir', icon: SendIcon },
  { to: '/movimientos', label: 'Movimientos', short: 'Historial', icon: ListIcon },
]

function initials(email: string) {
  const name = email.split('@')[0].replace(/[^a-zA-Z]/g, ' ').trim().split(/\s+/)
  return ((name[0]?.[0] ?? '') + (name[1]?.[0] ?? name[0]?.[1] ?? '')).toUpperCase()
}

export function Layout() {
  const { session, isAdmin, logout } = useAuth()
  const links = isAdmin ? [...userLinks, { to: '/admin', label: 'Administrador', short: 'Admin', icon: ShieldIcon }] : userLinks

  return (
    <div className="min-h-dvh md:flex">
      {/* Barra lateral (escritorio) */}
      <aside className="sticky top-0 hidden h-dvh w-64 shrink-0 flex-col border-r border-line bg-white p-5 md:flex">
        <div className="mb-8 flex items-center gap-3">
          <Logo />
          <div>
            <p className="font-bold leading-tight">Mollet</p>
            <p className="text-xs text-muted">Billetera Perú</p>
          </div>
        </div>
        <nav className="flex flex-col gap-1">
          {links.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${isActive ? 'bg-forest-100 text-forest-800' : 'text-ink/80 hover:bg-alabaster'}`
              }
            >
              <Icon /> {label}
            </NavLink>
          ))}
        </nav>
        <div className="mt-auto border-t border-line pt-4">
          <div className="flex items-center gap-3">
            <span className="flex size-9 items-center justify-center rounded-full bg-forest-50 text-xs font-bold text-forest-800">{initials(session!.email)}</span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold">{isAdmin ? 'Administrador' : 'Mi cuenta'}</p>
              <p className="truncate text-xs text-muted">{session!.email}</p>
            </div>
            <button onClick={logout} title="Cerrar sesión" className="rounded-lg p-2 text-muted hover:bg-alabaster hover:text-ink">
              <LogoutIcon />
            </button>
          </div>
        </div>
      </aside>

      {/* Cabecera (móvil) */}
      <header className="sticky top-0 z-10 flex items-center justify-between border-b border-line bg-white/90 px-4 py-3 backdrop-blur md:hidden">
        <div className="flex items-center gap-2.5">
          <Logo className="size-8" />
          <span className="font-bold">Mollet</span>
        </div>
        <button onClick={logout} className="flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-xs font-semibold text-muted">
          <LogoutIcon width={16} height={16} /> Salir
        </button>
      </header>

      <main className="mx-auto w-full max-w-5xl flex-1 px-4 pb-28 pt-6 md:px-10 md:pb-12 md:pt-10">
        <Outlet />
      </main>

      {/* Navegación inferior (móvil) */}
      <nav className="fixed inset-x-0 bottom-0 z-10 grid border-t border-line bg-white pb-[env(safe-area-inset-bottom)] md:hidden" style={{ gridTemplateColumns: `repeat(${links.length}, 1fr)` }}>
        {links.map(({ to, short, icon: Icon, end }) => (
          <NavLink key={to} to={to} end={end} className={({ isActive }) => `flex flex-col items-center gap-1 py-2.5 text-[11px] font-medium ${isActive ? 'text-forest-700' : 'text-muted'}`}>
            <Icon /> {short}
          </NavLink>
        ))}
      </nav>
    </div>
  )
}
