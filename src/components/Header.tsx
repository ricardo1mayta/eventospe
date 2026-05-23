import type { AuthUserDto } from '../types/api'

interface HeaderProps {
  cartCount: number
  currentUser: AuthUserDto | null
  onLogout: () => void
}

export function Header({ cartCount, currentUser, onLogout }: HeaderProps) {
  return (
    <header className="sticky top-0 z-40 border-b border-[var(--line)] bg-[rgba(255,255,255,0.9)] backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-8">
          <a href="#eventos" className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl border border-[rgba(243,216,166,0.25)] bg-[linear-gradient(135deg,_#b33b2e_0%,_#7f241b_48%,_#e4a83f_100%)] text-sm font-black text-white shadow-lg shadow-[rgba(127,36,27,0.35)]">
              P
            </div>
            <div>
              <p className="text-lg font-semibold tracking-tight text-[var(--color-text-dark)]">
                PachaEventos
              </p>
              <p className="text-xs text-[var(--muted)]">Festividades y cultura en vivo</p>
            </div>
          </a>
          <nav className="hidden items-center gap-6 md:flex">
            <a className="text-sm text-[var(--muted)] transition hover:text-[var(--color-primary)]" href="#eventos">
              Eventos
            </a>
            <a
              className="text-sm text-[var(--muted)] transition hover:text-[var(--color-primary)]"
              href="#organizadores"
            >
              Organizadores
            </a>
            <a
              className="text-sm text-[var(--muted)] transition hover:text-[var(--color-primary)]"
              href="#mis-entradas"
            >
              Mis entradas
            </a>
          </nav>
        </div>

        <div className="flex items-center gap-3">
          {currentUser ? (
            <>
              {(currentUser.role === 'organizer' || currentUser.role === 'admin') ? (
                <a
                  href="#/panel"
                  className="hidden rounded-full bg-[linear-gradient(135deg,_#015AF2_0%,_#04A9FA_100%)] px-4 py-2 text-sm font-semibold text-white transition hover:opacity-95 lg:inline-flex"
                >
                  Admin
                </a>
              ) : null}
              <div className="hidden rounded-full border border-[var(--line)] bg-white px-4 py-2 text-sm font-medium text-[var(--color-text-dark)] sm:inline-flex">
                {currentUser.name}
              </div>
              <button
                type="button"
                onClick={onLogout}
                className="hidden rounded-full border border-[var(--line)] bg-white px-4 py-2 text-sm font-medium text-[var(--color-text-dark)] transition hover:border-[rgba(1,90,242,0.28)] hover:bg-[rgba(1,90,242,0.05)] sm:inline-flex"
              >
                Salir
              </button>
            </>
          ) : (
            <>
              <a
                href="#/login"
                className="hidden rounded-full border border-[var(--line)] bg-white px-4 py-2 text-sm font-medium text-[var(--color-text-dark)] transition hover:border-[rgba(1,90,242,0.28)] hover:bg-[rgba(1,90,242,0.05)] sm:inline-flex"
              >
                Ingresar
              </a>
              <a
                href="#/registro"
                className="hidden rounded-full bg-[linear-gradient(135deg,_#015AF2_0%,_#04A9FA_100%)] px-4 py-2 text-sm font-semibold text-white transition hover:opacity-95 lg:inline-flex"
              >
                Crear cuenta
              </a>
            </>
          )}
          <button
            type="button"
            className="relative inline-flex items-center gap-2 rounded-full border border-[rgba(1,90,242,0.2)] bg-[rgba(1,90,242,0.08)] px-4 py-2 text-sm font-medium text-[var(--color-primary-dark)] transition hover:bg-[rgba(1,90,242,0.14)]"
          >
            <span className="text-base">🛒</span>
            <span className="hidden sm:inline">Carrito</span>
            <span className="inline-flex min-w-6 items-center justify-center rounded-full bg-[var(--accent)] px-1.5 py-0.5 text-xs font-bold text-[var(--bg-deep)]">
              {cartCount}
            </span>
          </button>
        </div>
      </div>
    </header>
  )
}
