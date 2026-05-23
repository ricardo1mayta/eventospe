import type { Event } from '../types/event'

interface EventCardProps {
  event: Event
  onBuy: (event: Event) => void
}

const currency = new Intl.NumberFormat('es-PE', {
  style: 'currency',
  currency: 'PEN',
  maximumFractionDigits: 0,
})

const dateFormatter = new Intl.DateTimeFormat('es-PE', {
  day: '2-digit',
  month: 'short',
})

export function EventCard({ event, onBuy }: EventCardProps) {
  const availableTicket = event.ticketTypes.find((ticket) => ticket.available > 0)
  const minPrice = Math.min(...event.ticketTypes.map((ticket) => ticket.price))
  const totalAvailable = event.ticketTypes.reduce(
    (sum, ticket) => sum + ticket.available,
    0,
  )

  return (
    <article className="group overflow-hidden rounded-[28px] border border-[var(--line)] bg-white shadow-xl shadow-[rgba(1,90,242,0.08)] transition duration-300 hover:-translate-y-1 hover:border-[rgba(4,169,250,0.35)] hover:shadow-[rgba(1,90,242,0.14)]">
      <div className="relative">
        <img
          src={event.imageUrl}
          alt={event.name}
          className="block w-full transition duration-500 group-hover:scale-[1.03]"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[rgba(34,28,35,0.76)] via-[rgba(34,28,35,0.08)] to-transparent" />
        <div className="absolute left-4 top-4 inline-flex rounded-full border border-[rgba(255,255,255,0.35)] bg-[rgba(255,255,255,0.2)] px-3 py-1 text-xs font-semibold text-white backdrop-blur">
          {event.category}
        </div>
        <div className="absolute bottom-4 left-4 rounded-2xl border border-[rgba(255,255,255,0.35)] bg-[rgba(255,255,255,0.2)] px-3 py-2 text-center backdrop-blur">
          <p className="text-[11px] uppercase tracking-[0.24em] text-white/80">
            Fecha
          </p>
          <p className="text-sm font-semibold text-white">
            {dateFormatter.format(new Date(event.date))}
          </p>
        </div>
      </div>

      <div className="space-y-5 p-5">
        <div>
          <h3 className="text-xl font-semibold tracking-tight text-[var(--color-text-dark)]">
            {event.name}
          </h3>
          <p className="mt-2 text-sm leading-6 text-[var(--muted)]">{event.description}</p>
        </div>

        <div className="grid grid-cols-2 gap-3 text-sm">
          <div className="rounded-2xl border border-[rgba(243,216,166,0.1)] bg-[rgba(243,216,166,0.04)] p-3">
            <p className="text-xs uppercase tracking-[0.2em] text-[var(--muted)]/70">Lugar</p>
            <p className="mt-1 font-medium text-[var(--color-text-dark)]">{event.venue}</p>
          </div>
          <div className="rounded-2xl border border-[rgba(243,216,166,0.1)] bg-[rgba(243,216,166,0.04)] p-3">
            <p className="text-xs uppercase tracking-[0.2em] text-[var(--muted)]/70">
              Departamento
            </p>
            <p className="mt-1 font-medium text-[var(--color-text-dark)]">{event.department}</p>
          </div>
          <div className="rounded-2xl border border-[rgba(243,216,166,0.1)] bg-[rgba(243,216,166,0.04)] p-3">
            <p className="text-xs uppercase tracking-[0.2em] text-[var(--muted)]/70">
              Precio desde
            </p>
            <p className="mt-1 font-medium text-[var(--color-text-dark)]">
              {currency.format(minPrice)}
            </p>
          </div>
          <div className="rounded-2xl border border-[rgba(243,216,166,0.1)] bg-[rgba(243,216,166,0.04)] p-3">
            <p className="text-xs uppercase tracking-[0.2em] text-[var(--muted)]/70">
              Disponibles
            </p>
            <p className="mt-1 font-medium text-[var(--color-text-dark)]">{totalAvailable}</p>
          </div>
        </div>

        <div className="flex gap-3">
          <button
            type="button"
            disabled={!availableTicket}
            onClick={() => onBuy(event)}
            className="flex-1 rounded-2xl bg-[linear-gradient(135deg,_#015AF2_0%,_#04A9FA_100%)] px-4 py-3 text-sm font-semibold text-white transition hover:opacity-95 disabled:cursor-not-allowed disabled:bg-[rgba(1,90,242,0.16)] disabled:text-[var(--muted)]"
          >
            {availableTicket ? 'Comprar entradas' : 'No disponible'}
          </button>
          <button
            type="button"
            className="rounded-2xl border border-[var(--line)] bg-[rgba(1,90,242,0.03)] px-4 py-3 text-sm font-semibold text-[var(--color-text-dark)] transition hover:bg-[rgba(1,90,242,0.08)]"
          >
            Ver detalle
          </button>
        </div>
      </div>
    </article>
  )
}
