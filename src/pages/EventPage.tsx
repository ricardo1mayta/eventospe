import { useEffect, useMemo, useState } from 'react'
import { ArtistSection } from '../components/ArtistSection'
import { ApiDebugPanel } from '../components/ApiDebugPanel'
import { EventFilters } from '../components/EventFilters'
import { EventGrid } from '../components/EventGrid'
import { Footer } from '../components/Footer'
import { Header } from '../components/Header'
import { HeroSearch } from '../components/HeroSearch'
import { OrganizerSection } from '../components/OrganizerSection'
import { artistService } from '../services/artistService'
import { cartService } from '../services/cartService'
import { eventService } from '../services/eventService'
import { organizerService } from '../services/organizerService'
import type { Artist, Event, EventFilters as EventFiltersValues, Organizer } from '../types/event'
import { ApiError } from '../services/apiClient'
import { isApiDebugEnabled } from '../services/apiDebug'
import type { AuthUserDto } from '../types/api'

const defaultFilters: EventFiltersValues = {
  search: '',
  category: '',
  department: '',
  date: '',
  maxPrice: 400,
}

interface EventPageProps {
  currentUser: AuthUserDto | null
  onLogout: () => void
}

export function EventPage({ currentUser, onLogout }: EventPageProps) {
  const [filters, setFilters] = useState<EventFiltersValues>(defaultFilters)
  const [events, setEvents] = useState<Event[]>([])
  const [organizers, setOrganizers] = useState<Organizer[]>([])
  const [artists, setArtists] = useState<Artist[]>([])
  const [allEvents, setAllEvents] = useState<Event[]>([])
  const [cartCount, setCartCount] = useState(0)
  const [isLoadingEvents, setIsLoadingEvents] = useState(false)
  const [eventsError, setEventsError] = useState('')
  const [dataSource, setDataSource] = useState<'api' | 'unknown'>('unknown')

  useEffect(() => {
    const loadStaticData = async () => {
      const [loadedOrganizers, loadedArtists, loadedCartCount] = await Promise.all([
        organizerService.getOrganizers(),
        artistService.getArtists(),
        cartService.getCount(),
      ])

      setOrganizers(loadedOrganizers)
      setArtists(loadedArtists)
      setCartCount(loadedCartCount)
    }

    void loadStaticData()
  }, [])

  useEffect(() => {
    const loadEvents = async () => {
      setIsLoadingEvents(true)
      setEventsError('')

      try {
        const loadedEvents = await eventService.getEvents(filters)
        setEvents(loadedEvents)
        setDataSource('api')

        if (
          filters.search.length === 0 &&
          filters.category.length === 0 &&
          filters.department.length === 0 &&
          filters.date.length === 0 &&
          filters.maxPrice === defaultFilters.maxPrice
        ) {
          setAllEvents(loadedEvents)
        }
      } catch (error) {
        setEvents([])
        setDataSource('unknown')
        setEventsError(
          error instanceof ApiError
            ? `${error.message} (${error.code})`
            : 'No se pudo cargar la informacion de eventos.',
        )
      } finally {
        setIsLoadingEvents(false)
      }
    }

    void loadEvents()
  }, [filters])

  const categories = useMemo(
    () => [...new Set(allEvents.map((event) => event.category))],
    [allEvents],
  )
  const departments = useMemo(
    () => [...new Set(allEvents.map((event) => event.department))],
    [allEvents],
  )

  const featuredArtists = useMemo(() => {
    const visibleArtistIds = new Set(events.flatMap((event) => event.artistIds))
    if (visibleArtistIds.size === 0) {
      return artists.slice(0, 3)
    }

    return artists.filter((artist) => visibleArtistIds.has(artist.id))
  }, [artists, events])

  const featuredOrganizers = useMemo(() => {
    const visibleOrganizerIds = new Set(events.map((event) => event.organizerId))
    const matches = organizers.filter((organizer) => visibleOrganizerIds.has(organizer.id))

    if (matches.length === 0) {
      return organizers.slice(0, 4)
    }

    return matches
  }, [events, organizers])

  const carouselEvents = useMemo(() => {
    const featured = allEvents.filter((event) => event.showInCarousel)
    return featured.length > 0 ? featured : allEvents.slice(0, 5)
  }, [allEvents])

  const handleFiltersChange = (patch: Partial<EventFiltersValues>) => {
    setFilters((current) => ({ ...current, ...patch }))
  }

  const resetFilters = () => {
    setFilters(defaultFilters)
  }

  const handleBuy = async (event: Event) => {
    const firstAvailableTicket = event.ticketTypes.find((ticket) => ticket.available > 0)
    if (!firstAvailableTicket) {
      return
    }

    const nextCount = await cartService.addTicket(firstAvailableTicket.id)
    setCartCount(nextCount)
  }

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top,_rgba(4,169,250,0.14),_transparent_20%),radial-gradient(circle_at_right,_rgba(208,41,19,0.08),_transparent_24%),linear-gradient(180deg,_#ffffff_0%,_#f4f9ff_42%,_#edf5ff_100%)] text-[var(--text)]">
      <Header cartCount={cartCount} currentUser={currentUser} onLogout={onLogout} />

      <main className="mx-auto flex max-w-7xl flex-col gap-10 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
        <HeroSearch
          carouselEvents={carouselEvents}
        />

        <section id="eventos" className="space-y-6">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="text-sm font-medium uppercase tracking-[0.24em] text-[var(--accent-soft)]/80">
                Cartelera peruana
              </p>
              <h2 className="mt-2 text-3xl font-semibold tracking-tight text-[var(--text)]">
                Encuentra peñas, festivales y encuentros con identidad
              </h2>
            </div>
            <div className="flex flex-col items-start gap-2 lg:items-end">
              <div className="rounded-full border border-[var(--line)] bg-[rgba(243,216,166,0.08)] px-4 py-2 text-sm text-[var(--muted)]">
                {isLoadingEvents ? 'Actualizando eventos...' : `${events.length} resultados`}
              </div>
              <div className="rounded-full border border-[rgba(1,90,242,0.14)] bg-[rgba(1,90,242,0.06)] px-4 py-2 text-xs font-medium uppercase tracking-[0.18em] text-[var(--color-primary-dark)]">
                {dataSource === 'api' ? 'Fuente: API beta.sismas.pe' : 'Fuente: no disponible'}
              </div>
            </div>
          </div>

          {eventsError ? (
            <div className="rounded-[24px] border border-[rgba(208,41,19,0.2)] bg-[rgba(208,41,19,0.07)] px-4 py-4 text-sm text-[var(--color-accent-red)]">
              Error cargando eventos desde la API: {eventsError}
            </div>
          ) : null}

          <EventFilters
            filters={filters}
            categories={categories}
            departments={departments}
            onChange={handleFiltersChange}
            onReset={resetFilters}
          />

          <EventGrid events={events} onBuy={handleBuy} onReset={resetFilters} />
        </section>

        <OrganizerSection organizers={featuredOrganizers} />
        <ArtistSection artists={featuredArtists} />
        {isApiDebugEnabled ? <ApiDebugPanel /> : null}
      </main>

      <Footer />
    </div>
  )
}
