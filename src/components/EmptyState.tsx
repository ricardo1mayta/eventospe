interface EmptyStateProps {
  onReset: () => void
}

export function EmptyState({ onReset }: EmptyStateProps) {
  return (
    <div className="flex min-h-[320px] flex-col items-center justify-center rounded-[28px] border border-dashed border-[var(--line)] bg-[rgba(79,36,23,0.34)] px-6 py-10 text-center">
      <div className="mb-5 flex h-18 w-18 items-center justify-center rounded-full bg-[rgba(228,168,63,0.12)] text-3xl text-[var(--accent-soft)]">
        ⌁
      </div>
      <h3 className="text-2xl font-semibold text-[var(--text)]">
        No encontramos eventos con estos filtros
      </h3>
      <p className="mt-3 max-w-md text-sm leading-7 text-[var(--muted)]">
        Prueba con otra categoría, cambia la fecha o amplía tu presupuesto para ver
        más opciones.
      </p>
      <button
        type="button"
        onClick={onReset}
        className="mt-6 rounded-full bg-[var(--accent)] px-5 py-3 text-sm font-semibold text-[var(--bg-deep)] transition hover:bg-[#efb85a]"
      >
        Limpiar filtros
      </button>
    </div>
  )
}
