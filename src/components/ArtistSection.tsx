import type { Artist } from '../types/event'

interface ArtistSectionProps {
  artists: Artist[]
}

export function ArtistSection({ artists }: ArtistSectionProps) {
  if (artists.length === 0) {
    return null
  }

  return (
    <section className="space-y-6">
      <div>
        <p className="text-sm font-medium uppercase tracking-[0.24em] text-[var(--accent-soft)]/80">
          Artistas destacados
        </p>
        <h2 className="mt-2 text-3xl font-semibold tracking-tight text-[var(--text)]">
          Voces y elencos que mueven la escena folclórica
        </h2>
      </div>

      <div className="grid gap-5 lg:grid-cols-3">
        {artists.map((artist) => (
          <article
            key={artist.id}
            className="overflow-hidden rounded-[28px] border border-[rgba(1,90,242,0.12)] bg-[rgba(255,255,255,0.94)] shadow-xl shadow-[rgba(1,90,242,0.08)]"
          >
            <div className="relative h-[25rem] w-full overflow-hidden bg-[linear-gradient(180deg,rgba(4,169,250,0.12)_0%,rgba(1,90,242,0.06)_100%)]">
              <div className="absolute left-[-28px] top-[-28px] h-28 w-28 rounded-full bg-[rgba(231,220,23,0.18)] blur-2xl" />
              <div className="absolute bottom-[-34px] right-[-20px] h-32 w-32 rounded-full bg-[rgba(4,169,250,0.16)] blur-2xl" />
              <img
                src={artist.imageUrl}
                alt={artist.name}
                className="relative z-10 h-full w-full object-cover"
              />
            </div>
            <div className="flex flex-1 flex-col justify-between space-y-4 p-5">
              <div>
                <h3 className="text-xl font-semibold text-[var(--color-text-dark)]">
                  {artist.name}
                </h3>
                <p className="text-sm text-[var(--muted)]">
                  {artist.genre} · {artist.city}
                </p>
              </div>
              <p className="text-sm leading-7 text-[var(--color-text-dark)]/78">{artist.bio}</p>
              {artist.instagram ? (
                <a
                  href={`https://instagram.com/${artist.instagram.replace(/^@/, '')}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex w-fit rounded-full border border-[rgba(1,90,242,0.12)] bg-[rgba(1,90,242,0.06)] px-3 py-1 text-xs font-medium uppercase tracking-[0.16em] text-[var(--color-primary-dark)] transition hover:bg-[rgba(1,90,242,0.1)]"
                >
                  link
                </a>
              ) : null}
            </div>
          </article>
        ))}
      </div>
    </section>
  )
}
