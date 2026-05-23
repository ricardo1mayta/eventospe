export function Footer() {
  return (
    <footer className="border-t border-[var(--line)] py-8">
      <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 text-sm text-[var(--muted)] sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
        <p>Compra, publica y difunde eventos peruanos desde una sola plataforma.</p>
        <div className="flex flex-wrap gap-4">
          <a href="#eventos" className="transition hover:text-[var(--text)]">
            Eventos
          </a>
          <a href="#organizadores" className="transition hover:text-[var(--text)]">
            Organizadores
          </a>
          <a href="#mis-entradas" className="transition hover:text-[var(--text)]">
            Mis entradas
          </a>
        </div>
      </div>
    </footer>
  )
}
