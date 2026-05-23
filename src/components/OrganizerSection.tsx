import type { Organizer } from '../types/event'

interface OrganizerSectionProps {
  organizers: Organizer[]
}

export function OrganizerSection({ organizers }: OrganizerSectionProps) {
  return (
    <section id="organizadores" className="space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-medium uppercase tracking-[0.24em] text-[var(--accent-soft)]/80">
            Organizadores destacados
          </p>
          <h2 className="mt-2 text-3xl font-semibold tracking-tight text-[var(--text)]">
            Colectivos y productores que sostienen la fiesta
          </h2>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {organizers.map((organizer) => (
          <article
            key={organizer.id}
            className="flex items-center gap-4 rounded-[24px] border border-[var(--line)] bg-[rgba(79,36,23,0.42)] p-4 backdrop-blur-xl"
          >
            <img
              src={organizer.imageUrl}
              alt={organizer.name}
              className="h-16 w-16 rounded-2xl object-cover"
            />
            <div>
              <h3 className="font-semibold text-[var(--text)]">{organizer.name}</h3>
              <p className="mt-1 text-sm text-[var(--muted)]">{organizer.type}</p>
            </div>
          </article>
        ))}
      </div>
    </section>
  )
}
