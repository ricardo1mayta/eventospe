import type { Event } from '../types/event'
import { EmptyState } from './EmptyState'
import { EventCard } from './EventCard'

interface EventGridProps {
  events: Event[]
  onBuy: (event: Event) => void
  onReset: () => void
}

export function EventGrid({ events, onBuy, onReset }: EventGridProps) {
  if (events.length === 0) {
    return <EmptyState onReset={onReset} />
  }

  return (
    <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
      {events.map((event) => (
        <EventCard key={event.id} event={event} onBuy={onBuy} />
      ))}
    </div>
  )
}
