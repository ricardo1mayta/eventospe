import { useEffect, useState } from 'react'
import { apiDebugStore, isApiDebugEnabled, type ApiDebugEntry } from '../services/apiDebug'

export function ApiDebugPanel() {
  const [entries, setEntries] = useState<ApiDebugEntry[]>([])

  useEffect(() => apiDebugStore.subscribe(setEntries), [])

  if (!isApiDebugEnabled) {
    return null
  }

  return (
    <section className="rounded-[28px] border border-[var(--line)] bg-[rgba(255,255,255,0.92)] p-5 shadow-xl shadow-[rgba(1,90,242,0.08)]">
      <div className="mb-4 flex items-center justify-between gap-3">
        <div>
          <p className="text-sm font-medium uppercase tracking-[0.24em] text-[var(--accent-soft)]/80">
            Debug API
          </p>
          <h2 className="mt-2 text-2xl font-semibold tracking-tight text-[var(--color-text-dark)]">
            Requests al backend
          </h2>
        </div>
        <button
          type="button"
          onClick={() => apiDebugStore.clear()}
          className="rounded-full border border-[var(--line)] bg-white px-4 py-2 text-sm font-medium text-[var(--color-text-dark)] transition hover:bg-[rgba(1,90,242,0.05)]"
        >
          Limpiar
        </button>
      </div>

      {entries.length === 0 ? (
        <p className="text-sm text-[var(--muted)]">
          Todavia no hay requests registradas.
        </p>
      ) : (
        <div className="space-y-3">
          {entries.map((entry) => (
            <article
              key={entry.id}
              className="rounded-2xl border border-[var(--line)] bg-white px-4 py-4"
            >
              <div className="flex flex-col gap-2 lg:flex-row lg:items-center lg:justify-between">
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-[var(--color-text-dark)]">
                    {entry.method} {entry.url}
                  </p>
                  <p className="mt-1 text-xs text-[var(--muted)]">
                    {entry.visibility === 'public' ? 'Publico sin token' : 'Privado con token'}
                    {' · '}
                    {entry.durationMs !== undefined ? `${entry.durationMs} ms` : 'En progreso'}
                    {entry.statusCode ? ` · HTTP ${entry.statusCode}` : ''}
                  </p>
                </div>
                <span
                  className={`rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] ${
                    entry.status === 'success'
                      ? 'bg-[rgba(34,197,94,0.12)] text-[rgb(21,128,61)]'
                      : entry.status === 'error'
                        ? 'bg-[rgba(208,41,19,0.12)] text-[var(--color-accent-red)]'
                        : 'bg-[rgba(1,90,242,0.08)] text-[var(--color-primary-dark)]'
                  }`}
                >
                  {entry.status}
                </span>
              </div>

              {entry.errorMessage ? (
                <p className="mt-3 text-sm text-[var(--color-accent-red)]">
                  {entry.errorMessage}
                </p>
              ) : null}
            </article>
          ))}
        </div>
      )}
    </section>
  )
}
