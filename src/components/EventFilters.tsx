import type { EventFilters as EventFiltersValues } from '../types/event'

interface EventFiltersProps {
  filters: EventFiltersValues
  categories: string[]
  departments: string[]
  onChange: (patch: Partial<EventFiltersValues>) => void
  onReset: () => void
}

export function EventFilters({
  filters,
  categories,
  departments,
  onChange,
  onReset,
}: EventFiltersProps) {
  return (
    <section className="rounded-[28px] border border-[var(--line)] bg-[rgba(255,255,255,0.9)] p-5 shadow-xl shadow-[rgba(1,90,242,0.08)] backdrop-blur-xl">
      <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-medium text-[var(--color-text-dark)]">Filtra tu próxima salida cultural</p>
          <p className="text-sm text-[var(--muted)]">
            Ajusta género, región, fecha y presupuesto.
          </p>
        </div>
        <button
          type="button"
          onClick={onReset}
          className="self-start rounded-full border border-[var(--line)] px-4 py-2 text-sm text-[var(--muted)] transition hover:bg-[rgba(243,216,166,0.06)] hover:text-[var(--text)]"
        >
          Limpiar filtros
        </button>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-5">
        <label className="space-y-2">
          <span className="text-xs font-medium uppercase tracking-[0.2em] text-[var(--accent-soft)]/80">
            Categoría
          </span>
          <select
            value={filters.category}
            onChange={(event) => onChange({ category: event.target.value })}
            className="w-full rounded-2xl border border-[var(--line)] bg-white px-4 py-3 text-sm text-[var(--color-text-dark)] outline-none transition focus:border-[rgba(1,90,242,0.55)]"
          >
            <option value="">Todas</option>
            {categories.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
        </label>

        <label className="space-y-2">
          <span className="text-xs font-medium uppercase tracking-[0.2em] text-[var(--accent-soft)]/80">
            Departamento
          </span>
          <select
            value={filters.department}
            onChange={(event) => onChange({ department: event.target.value })}
            className="w-full rounded-2xl border border-[var(--line)] bg-white px-4 py-3 text-sm text-[var(--color-text-dark)] outline-none transition focus:border-[rgba(1,90,242,0.55)]"
          >
            <option value="">Todos</option>
            {departments.map((department) => (
              <option key={department} value={department}>
                {department}
              </option>
            ))}
          </select>
        </label>

        <label className="space-y-2">
          <span className="text-xs font-medium uppercase tracking-[0.2em] text-[var(--accent-soft)]/80">
            Fecha
          </span>
          <input
            type="date"
            value={filters.date}
            onChange={(event) => onChange({ date: event.target.value })}
            className="w-full rounded-2xl border border-[var(--line)] bg-white px-4 py-3 text-sm text-[var(--color-text-dark)] outline-none transition focus:border-[rgba(1,90,242,0.55)]"
          />
        </label>

        <label className="space-y-2 xl:col-span-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium uppercase tracking-[0.2em] text-[var(--accent-soft)]/80">
              Precio máximo
            </span>
            <span className="text-sm font-semibold text-[var(--color-text-dark)]">
              S/ {filters.maxPrice}
            </span>
          </div>
          <input
            type="range"
            min="30"
            max="400"
            step="5"
            value={filters.maxPrice}
            onChange={(event) => onChange({ maxPrice: Number(event.target.value) })}
            className="h-2 w-full cursor-pointer appearance-none rounded-full bg-[rgba(243,216,166,0.14)] accent-[var(--accent)]"
          />
          <div className="flex justify-between text-xs text-[var(--muted)]/70">
            <span>S/ 30</span>
            <span>S/ 400</span>
          </div>
        </label>
      </div>
    </section>
  )
}
