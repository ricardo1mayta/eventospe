import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react'
import { ApiError } from '../services/apiClient'
import { organizerApiService } from '../services/organizerApiService'
import { artistApiService } from '../services/artistApiService'
import { artistService } from '../services/artistService'
import { partnerApiService } from '../services/partnerApiService'
import { organizerService } from '../services/organizerService'
import { uploadService } from '../services/uploadService'
import { courtesyService } from '../services/courtesyService'
import { ticketService } from '../services/ticketService'
import type {
  AuthUserDto,
  CourtesyTicketDto,
  CreateArtistRequest,
  CreatePartnerRequest,
  EventCategory,
  EventDto,
  EventStatus,
  PartnerCategory,
  TicketAccessType,
  TicketValidationResponse,
  UpsertEventRequest,
} from '../types/api'
import type { Artist, Organizer } from '../types/event'

type PanelSection =
  | 'events'
  | 'create-event'
  | 'artist'
  | 'partner'
  | 'courtesy'
  | 'validate'

interface OrganizerPanelPageProps {
  user: AuthUserDto
  onNavigateHome: () => void
}

type ScannerModalState = {
  tone: 'success' | 'error'
  title: string
  message: string
  details?: string[]
}

const sectionItems: Array<{ id: PanelSection; label: string }> = [
  { id: 'events', label: 'Mi lista de eventos' },
  { id: 'create-event', label: 'Crear un nuevo' },
  { id: 'artist', label: 'Registrar artista' },
  { id: 'partner', label: 'Registrar logo o partner' },
  { id: 'courtesy', label: 'Entradas de cortesia' },
  { id: 'validate', label: 'Validacion de tickets' },
]

const eventCategories: EventCategory[] = [
  'Concierto',
  'Festival',
  'Teatro',
  'Deportes',
  'Experiencia',
]

const eventStatuses: EventStatus[] = ['draft', 'published', 'sold-out', 'cancelled']
const partnerCategories: PartnerCategory[] = ['Organizador', 'Productora', 'Promotor', 'Aliado']
const accessTypes: TicketAccessType[] = ['regular', 'vip', 'courtesy']

const initialEventForm: UpsertEventRequest = {
  title: '',
  category: 'Festival',
  status: 'draft',
  date: '',
  location: '',
  venue: '',
  image: '',
  carouselImage: '',
  showInCarousel: false,
  excerpt: '',
  description: '',
  capacity: 100,
  tags: [],
  ticketTypes: [{ name: 'General', accessType: 'regular', price: 0, stock: 100 }],
}

const initialArtistForm: CreateArtistRequest = {
  name: '',
  genre: '',
  city: '',
  claim: '',
  instagram: '',
  image: '',
  featured: true,
}

const initialPartnerForm: CreatePartnerRequest = {
  name: '',
  category: 'Aliado',
  logo: '',
  featured: true,
}

const parseError = (error: unknown, fallback: string) => {
  if (error instanceof ApiError) {
    return `${error.message} (${error.code})`
  }

  return fallback
}

const getCourtesyStatusBadgeClass = (status: CourtesyTicketDto['status']) => {
  if (status === 'issued') {
    return 'border-[rgba(22,163,74,0.2)] bg-[rgba(22,163,74,0.1)] text-[rgb(21,128,61)]'
  }

  return 'border-[rgba(220,38,38,0.2)] bg-[rgba(220,38,38,0.08)] text-[rgb(185,28,28)]'
}

const getCourtesyStatusLabel = (status: CourtesyTicketDto['status']) => {
  if (status === 'issued') {
    return 'Sin usar'
  }

  if (status === 'used') {
    return 'Usado'
  }

  return status
}

const formatDateTimeLocal = (value: string) => {
  if (!value) {
    return ''
  }

  const parsed = new Date(value)
  if (Number.isNaN(parsed.getTime())) {
    return value
  }

  const offset = parsed.getTimezoneOffset()
  const local = new Date(parsed.getTime() - offset * 60_000)
  return local.toISOString().slice(0, 16)
}

const mapEventToForm = (event: EventDto): UpsertEventRequest => ({
  title: event.title,
  category: event.category,
  status: event.status,
  date: formatDateTimeLocal(event.date),
  location: event.location,
  venue: event.venue,
  image: event.image,
  carouselImage: event.carouselImage ?? '',
  showInCarousel: event.showInCarousel,
  excerpt: event.excerpt,
  description: event.description,
  capacity: event.capacity,
  tags: event.tags,
  ticketTypes: event.ticketTypes.map((ticket) => ({
    name: ticket.name,
    accessType: ticket.accessType,
    price: ticket.price,
    stock: ticket.stock,
  })),
})

export function OrganizerPanelPage({ user, onNavigateHome }: OrganizerPanelPageProps) {
  const [activeSection, setActiveSection] = useState<PanelSection>('events')
  const [events, setEvents] = useState<EventDto[]>([])
  const [artists, setArtists] = useState<Artist[]>([])
  const [partners, setPartners] = useState<Organizer[]>([])
  const [courtesyTickets, setCourtesyTickets] = useState<CourtesyTicketDto[]>([])
  const [isLoadingEvents, setIsLoadingEvents] = useState(false)
  const [isLoadingCourtesy, setIsLoadingCourtesy] = useState(false)
  const [eventsError, setEventsError] = useState('')
  const [panelMessage, setPanelMessage] = useState('')
  const [panelError, setPanelError] = useState('')
  const [eventForm, setEventForm] = useState<UpsertEventRequest>(initialEventForm)
  const [editingEventId, setEditingEventId] = useState<string | null>(null)
  const [artistForm, setArtistForm] = useState<CreateArtistRequest>(initialArtistForm)
  const [editingArtistId, setEditingArtistId] = useState<string | null>(null)
  const [partnerForm, setPartnerForm] = useState<CreatePartnerRequest>(initialPartnerForm)
  const [editingPartnerId, setEditingPartnerId] = useState<string | null>(null)
  const [courtesyForm, setCourtesyForm] = useState({ eventId: '', quantity: 1 })
  const [courtesyFilterEventId, setCourtesyFilterEventId] = useState('')
  const [isCourtesyModalOpen, setIsCourtesyModalOpen] = useState(false)
  const [courtesyPage, setCourtesyPage] = useState(1)
  const [courtesyPageSize, setCourtesyPageSize] = useState(10)
  const [selectedCourtesyIds, setSelectedCourtesyIds] = useState<string[]>([])
  const [ticketCode, setTicketCode] = useState('')
  const [ticketValidation, setTicketValidation] = useState<TicketValidationResponse | null>(null)
  const [scannerModal, setScannerModal] = useState<ScannerModalState | null>(null)
  const [cameraError, setCameraError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const videoRef = useRef<HTMLVideoElement | null>(null)
  const scannerStreamRef = useRef<MediaStream | null>(null)
  const scannerIntervalRef = useRef<number | null>(null)
  const lastScannedCodeRef = useRef('')
  const lastScanAtRef = useRef(0)

  useEffect(() => {
    const loadArtists = async () => {
      try {
        const response = await artistService.getArtists()
        setArtists(response)
      } catch {
        setArtists([])
      }
    }

    void loadArtists()
  }, [])

  useEffect(() => {
    const loadPartners = async () => {
      try {
        const response = await organizerService.getOrganizers()
        setPartners(response)
      } catch {
        setPartners([])
      }
    }

    void loadPartners()
  }, [])

  useEffect(() => {
    const loadPanelData = async () => {
      setIsLoadingEvents(true)
      setEventsError('')

      try {
        const response = await organizerApiService.getEvents()
        setEvents(response)
      } catch (error) {
        setEventsError(parseError(error, 'No se pudo cargar tus eventos.'))
      } finally {
        setIsLoadingEvents(false)
      }
    }

    if (user.role === 'organizer' || user.role === 'admin') {
      void loadPanelData()
    }
  }, [user.role])

  useEffect(() => {
    const loadCourtesy = async () => {
      setIsLoadingCourtesy(true)

      try {
        const response = await courtesyService.getCourtesyTickets()
        setCourtesyTickets(response)
      } catch {
        setCourtesyTickets([])
      } finally {
        setIsLoadingCourtesy(false)
      }
    }

    if (
      (user.role === 'organizer' || user.role === 'admin') &&
      (activeSection === 'courtesy' || activeSection === 'validate')
    ) {
      void loadCourtesy()
    }
  }, [activeSection, user.role])

  const filteredCourtesyTickets = useMemo(() => {
    if (!courtesyFilterEventId) {
      return []
    }

    return courtesyTickets
      .filter((ticket) => ticket.eventId === courtesyFilterEventId)
      .sort((left, right) => new Date(right.issuedAt).getTime() - new Date(left.issuedAt).getTime())
  }, [courtesyFilterEventId, courtesyTickets])

  const courtesyTotalPages = Math.max(1, Math.ceil(filteredCourtesyTickets.length / courtesyPageSize))

  useEffect(() => {
    if (courtesyPage > courtesyTotalPages) {
      setCourtesyPage(courtesyTotalPages)
    }
  }, [courtesyPage, courtesyTotalPages])

  const paginatedCourtesyTickets = useMemo(() => {
    const start = (courtesyPage - 1) * courtesyPageSize
    return filteredCourtesyTickets.slice(start, start + courtesyPageSize)
  }, [courtesyPage, courtesyPageSize, filteredCourtesyTickets])

  const visibleCourtesyIds = useMemo(
    () => paginatedCourtesyTickets.map((ticket) => ticket.id),
    [paginatedCourtesyTickets],
  )

  const allVisibleCourtesySelected =
    visibleCourtesyIds.length > 0 &&
    visibleCourtesyIds.every((ticketId) => selectedCourtesyIds.includes(ticketId))

  useEffect(() => {
    const stopScanner = () => {
      if (scannerIntervalRef.current !== null) {
        window.clearInterval(scannerIntervalRef.current)
        scannerIntervalRef.current = null
      }

      const stream = scannerStreamRef.current
      if (stream) {
        stream.getTracks().forEach((track) => track.stop())
        scannerStreamRef.current = null
      }

      if (videoRef.current) {
        videoRef.current.srcObject = null
      }
    }

    const startScanner = async () => {
      if (activeSection !== 'validate') {
        stopScanner()
        return
      }

      setCameraError('')

      if (!navigator.mediaDevices?.getUserMedia) {
        setCameraError('Tu navegador no soporta acceso a camara.')
        return
      }

      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: {
            facingMode: { ideal: 'environment' },
          },
          audio: false,
        })

        scannerStreamRef.current = stream

        if (videoRef.current) {
          videoRef.current.srcObject = stream
          await videoRef.current.play()
        }

        if (!('BarcodeDetector' in window)) {
          setCameraError('Este dispositivo no soporta lectura QR automatica en navegador.')
          return
        }

        const detector = new (window as Window & {
          BarcodeDetector: new (options?: { formats?: string[] }) => {
            detect: (source: ImageBitmapSource) => Promise<Array<{ rawValue?: string }>>
          }
        }).BarcodeDetector({ formats: ['qr_code'] })

        scannerIntervalRef.current = window.setInterval(async () => {
          if (
            !videoRef.current ||
            videoRef.current.readyState < 2 ||
            isSubmitting ||
            scannerModal !== null
          ) {
            return
          }

          try {
            const codes = await detector.detect(videoRef.current)
            const code = codes[0]?.rawValue?.trim()

            if (!code) {
              return
            }

            const now = Date.now()
            if (lastScannedCodeRef.current === code && now - lastScanAtRef.current < 5000) {
              return
            }

            lastScannedCodeRef.current = code
            lastScanAtRef.current = now
            setTicketCode(code)
            await runTicketValidation(code, 'camera')
          } catch {
            // ignore frame read errors
          }
        }, 900)
      } catch {
        setCameraError('No se pudo habilitar la camara. Revisa permisos del navegador.')
      }
    }

    void startScanner()

    return () => {
      stopScanner()
    }
  }, [activeSection, isSubmitting, scannerModal])

  const clearFeedback = () => {
    setPanelError('')
    setPanelMessage('')
  }

  const closeCourtesyModal = () => {
    setIsCourtesyModalOpen(false)
    setCourtesyForm({ eventId: '', quantity: 1 })
  }

  const updateTicketType = (
    index: number,
    key: keyof UpsertEventRequest['ticketTypes'][number],
    value: string | number,
  ) => {
    setEventForm((current) => ({
      ...current,
      ticketTypes: current.ticketTypes.map((ticketType, ticketIndex) =>
        ticketIndex === index ? { ...ticketType, [key]: value } : ticketType,
      ),
    }))
  }

  const handleImageUpload = async (file: File, onValue: (value: string) => void) => {
    clearFeedback()
    setIsSubmitting(true)

    try {
      const response = await uploadService.uploadImage(file)
      onValue(response.imageUrl)
      setPanelMessage(response.message)
    } catch (error) {
      setPanelError(parseError(error, 'No se pudo subir la imagen.'))
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleCreateEvent = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    clearFeedback()
    setIsSubmitting(true)

    try {
      const payload = {
        ...eventForm,
        carouselImage: eventForm.carouselImage || null,
        tags: eventForm.tags?.filter(Boolean) ?? [],
      }
      const created = await organizerApiService.createEvent(payload)
      setEvents((current) => [created, ...current])
      setEventForm(initialEventForm)
      setCourtesyForm((current) => ({ ...current, eventId: created.id }))
      setPanelMessage('Evento creado correctamente.')
      setActiveSection('events')
    } catch (error) {
      setPanelError(parseError(error, 'No se pudo crear el evento.'))
    } finally {
      setIsSubmitting(false)
    }
  }

  const startEditEvent = (event: EventDto) => {
    clearFeedback()
    setEditingEventId(event.id)
    setEventForm(mapEventToForm(event))
    setActiveSection('create-event')
  }

  const resetEventEditor = () => {
    setEditingEventId(null)
    setEventForm(initialEventForm)
  }

  const handleSaveEvent = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (editingEventId) {
      clearFeedback()
      setIsSubmitting(true)

      try {
        const payload = {
          ...eventForm,
          carouselImage: eventForm.carouselImage || null,
          tags: eventForm.tags?.filter(Boolean) ?? [],
        }
        const updated = await organizerApiService.updateEvent(editingEventId, payload)
        setEvents((current) => current.map((item) => (item.id === updated.id ? updated : item)))
        resetEventEditor()
        setPanelMessage('Evento actualizado correctamente.')
        setActiveSection('events')
      } catch (error) {
        setPanelError(parseError(error, 'No se pudo actualizar el evento.'))
      } finally {
        setIsSubmitting(false)
      }

      return
    }

    await handleCreateEvent(event)
  }

  const handleDeleteEvent = async (event: EventDto) => {
    if (!window.confirm(`Eliminar "${event.title}"?`)) {
      return
    }

    clearFeedback()
    setIsSubmitting(true)

    try {
      await organizerApiService.deleteEvent(event.id)
      setEvents((current) => current.filter((item) => item.id !== event.id))
      if (editingEventId === event.id) {
        resetEventEditor()
      }
      setPanelMessage('Evento eliminado correctamente.')
    } catch (error) {
      setPanelError(parseError(error, 'No se pudo eliminar el evento.'))
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleCreateArtist = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    clearFeedback()

    if (editingArtistId) {
      setPanelError('El contrato actual no expone un endpoint para actualizar artistas.')
      return
    }

    setIsSubmitting(true)

    try {
      const payload = {
        ...artistForm,
        instagram: artistForm.instagram || null,
      }
      const created = await artistApiService.createArtist(payload)
      setArtists((current) => [
        {
          id: created.id,
          name: created.name,
          genre: created.genre,
          city: created.city,
          bio: created.claim,
          instagram: created.instagram ?? '',
          imageUrl: created.image,
        },
        ...current,
      ])
      setArtistForm(initialArtistForm)
      setPanelMessage('Artista registrado correctamente.')
    } catch (error) {
      setPanelError(parseError(error, 'No se pudo registrar el artista.'))
    } finally {
      setIsSubmitting(false)
    }
  }

  const startEditArtist = (artist: Artist) => {
    clearFeedback()
    setEditingArtistId(artist.id)
    setArtistForm({
      name: artist.name,
      genre: artist.genre,
      city: artist.city,
      claim: artist.bio,
      instagram: artist.instagram,
      image: artist.imageUrl,
      featured: true,
    })
  }

  const resetArtistEditor = () => {
    setEditingArtistId(null)
    setArtistForm(initialArtistForm)
  }

  const handleCreatePartner = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    clearFeedback()

    if (editingPartnerId) {
      setPanelError('El contrato actual no expone un endpoint para actualizar partners.')
      return
    }

    setIsSubmitting(true)

    try {
      const created = await partnerApiService.createPartner(partnerForm)
      setPartners((current) => [
        {
          id: created.id,
          name: created.name,
          type: created.category,
          imageUrl: created.logo,
        },
        ...current,
      ])
      setPartnerForm(initialPartnerForm)
      setPanelMessage('Partner registrado correctamente.')
    } catch (error) {
      setPanelError(parseError(error, 'No se pudo registrar el partner.'))
    } finally {
      setIsSubmitting(false)
    }
  }

  const startEditPartner = (partner: Organizer) => {
    clearFeedback()
    setEditingPartnerId(partner.id)
    setPartnerForm({
      name: partner.name,
      category: partner.type,
      logo: partner.imageUrl,
      featured: true,
    })
  }

  const resetPartnerEditor = () => {
    setEditingPartnerId(null)
    setPartnerForm(initialPartnerForm)
  }

  const handleCreateCourtesy = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    clearFeedback()
    setIsSubmitting(true)

    try {
      const response = await courtesyService.createCourtesyTickets(courtesyForm.eventId, {
        quantity: courtesyForm.quantity,
      })
      setCourtesyTickets((current) => [...response.tickets, ...current])
      setCourtesyFilterEventId(courtesyForm.eventId)
      setSelectedCourtesyIds([])
      setCourtesyPage(1)
      closeCourtesyModal()
      setPanelMessage(`${response.generated} cortesia(s) creadas para ${response.eventTitle}.`)
    } catch (error) {
      setPanelError(parseError(error, 'No se pudieron crear las cortesias.'))
    } finally {
      setIsSubmitting(false)
    }
  }

  const runTicketValidation = async (code: string, source: 'camera' | 'manual') => {
    clearFeedback()
    setIsSubmitting(true)

    try {
      const response = await ticketService.validateTicket({ code })
      setTicketValidation(response)
      setScannerModal({
        tone: 'success',
        title: source === 'camera' ? 'QR valido' : 'Ticket validado',
        message: `${response.ticket.eventTitle} · ${response.ticket.ticketTypeName}`,
        details: [
          `Codigo: ${response.ticket.code}`,
          `Ubicacion: ${response.ticket.venue} · ${response.ticket.location}`,
          `Comprador: ${response.ticket.buyerName ?? 'Sin nombre'}`,
        ],
      })
    } catch (error) {
      setTicketValidation(null)
      setScannerModal({
        tone: 'error',
        title: source === 'camera' ? 'QR invalido' : 'Error de validacion',
        message: parseError(error, 'No se pudo validar el ticket.'),
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleManualTicketSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!ticketCode.trim()) {
      return
    }

    await runTicketValidation(ticketCode.trim(), 'manual')
  }

  const toggleCourtesySelection = (ticketId: string) => {
    setSelectedCourtesyIds((current) =>
      current.includes(ticketId)
        ? current.filter((id) => id !== ticketId)
        : [...current, ticketId],
    )
  }

  const toggleVisibleCourtesySelection = () => {
    setSelectedCourtesyIds((current) => {
      if (allVisibleCourtesySelected) {
        return current.filter((id) => !visibleCourtesyIds.includes(id))
      }

      return [...new Set([...current, ...visibleCourtesyIds])]
    })
  }

  const handleDownloadCourtesyZip = async () => {
    if (selectedCourtesyIds.length === 0) {
      return
    }

    clearFeedback()
    setIsSubmitting(true)

    try {
      const blob = await courtesyService.downloadCourtesyZip(selectedCourtesyIds)
      const url = window.URL.createObjectURL(blob)
      const link = window.document.createElement('a')
      link.href = url
      link.download = `cortesias-${selectedCourtesyIds.length}.zip`
      window.document.body.append(link)
      link.click()
      link.remove()
      window.URL.revokeObjectURL(url)
      setPanelMessage('ZIP generado correctamente.')
    } catch (error) {
      setPanelError(parseError(error, 'No se pudo descargar el ZIP de cortesia.'))
    } finally {
      setIsSubmitting(false)
    }
  }

  if (user.role !== 'organizer' && user.role !== 'admin') {
    return (
      <div className="min-h-screen bg-[linear-gradient(180deg,_#ffffff_0%,_#f4f9ff_58%,_#edf5ff_100%)] px-4 py-8">
        <div className="mx-auto max-w-3xl rounded-[32px] border border-[var(--line)] bg-white p-8 shadow-xl shadow-[rgba(1,90,242,0.08)]">
          <h1 className="text-3xl font-semibold tracking-tight text-[var(--color-text-dark)]">
            Tu cuenta no tiene panel de organizador
          </h1>
          <p className="mt-3 text-[var(--muted)]">
            El menu de eventos, artistas, partners, cortesias y validacion solo aplica para roles
            `organizer` o `admin`.
          </p>
          <button
            type="button"
            onClick={onNavigateHome}
            className="mt-6 rounded-2xl bg-[linear-gradient(135deg,_#015AF2_0%,_#04A9FA_100%)] px-5 py-3 text-sm font-semibold text-white"
          >
            Volver al inicio
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top,_rgba(4,169,250,0.16),_transparent_20%),linear-gradient(180deg,_#ffffff_0%,_#f4f9ff_52%,_#edf5ff_100%)] px-4 py-8 sm:px-6 lg:px-8">
      <div className="w-full">
        <div className="mb-6 flex flex-col gap-4 rounded-[32px] border border-[var(--line)] bg-white/90 p-6 shadow-xl shadow-[rgba(1,90,242,0.08)] lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="text-sm font-medium uppercase tracking-[0.24em] text-[var(--accent-soft)]/80">
              Panel de organizador
            </p>
            <h1 className="mt-2 text-3xl font-semibold tracking-tight text-[var(--color-text-dark)]">
              {user.name}
            </h1>
            <p className="mt-2 text-sm text-[var(--muted)]">
              Gestiona tus eventos, artistas, partners, cortesia y validacion desde un solo menu.
            </p>
          </div>
          <button
            type="button"
            onClick={onNavigateHome}
            className="rounded-2xl border border-[var(--line)] bg-white px-4 py-3 text-sm font-medium text-[var(--color-text-dark)]"
          >
            Ir a cartelera publica
          </button>
        </div>

        {panelError ? (
          <div className="mb-4 rounded-2xl border border-[rgba(208,41,19,0.18)] bg-[rgba(208,41,19,0.06)] px-4 py-3 text-sm text-[var(--color-accent-red)]">
            {panelError}
          </div>
        ) : null}
        {panelMessage ? (
          <div className="mb-4 rounded-2xl border border-[rgba(1,90,242,0.16)] bg-[rgba(1,90,242,0.06)] px-4 py-3 text-sm text-[var(--color-primary-dark)]">
            {panelMessage}
          </div>
        ) : null}

        <div className="grid gap-6 lg:grid-cols-[280px_minmax(0,1fr)]">
          <aside className="rounded-[32px] border border-[var(--line)] bg-white/92 p-4 shadow-xl shadow-[rgba(1,90,242,0.06)]">
            <nav className="space-y-2">
              {sectionItems.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveSection(item.id)}
                  className={`flex w-full rounded-2xl px-4 py-3 text-left text-sm font-medium transition ${
                    activeSection === item.id
                      ? 'bg-[linear-gradient(135deg,_#015AF2_0%,_#04A9FA_100%)] text-white'
                      : 'text-[var(--color-text-dark)] hover:bg-[rgba(1,90,242,0.06)]'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </nav>
          </aside>

          <section className="rounded-[32px] border border-[var(--line)] bg-white/94 p-6 shadow-xl shadow-[rgba(1,90,242,0.08)] sm:p-8">
            {activeSection === 'events' ? (
              <div className="space-y-5">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <h2 className="text-2xl font-semibold text-[var(--color-text-dark)]">
                      Mi lista de eventos
                    </h2>
                    <p className="mt-1 text-sm text-[var(--muted)]">
                      Eventos publicados y borradores asociados a tu cuenta.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveSection('create-event')}
                    className="rounded-2xl bg-[linear-gradient(135deg,_#015AF2_0%,_#04A9FA_100%)] px-4 py-3 text-sm font-semibold text-white"
                  >
                    Crear un nuevo
                  </button>
                </div>

                {isLoadingEvents ? <p className="text-sm text-[var(--muted)]">Cargando eventos...</p> : null}
                {eventsError ? <p className="text-sm text-[var(--color-accent-red)]">{eventsError}</p> : null}

                <div className="grid gap-4">
                  {events.map((event) => (
                    <article
                      key={event.id}
                      className="rounded-[24px] border border-[var(--line)] bg-[rgba(1,90,242,0.03)] p-5"
                    >
                      <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
                        <div>
                          <h3 className="text-xl font-semibold text-[var(--color-text-dark)]">
                            {event.title}
                          </h3>
                          <p className="mt-1 text-sm text-[var(--muted)]">
                            {event.category} · {event.venue} · {event.location}
                          </p>
                          <p className="mt-2 text-sm text-[var(--muted)]">{event.excerpt || event.description}</p>
                        </div>
                        <div className="flex flex-wrap items-center gap-2">
                          <div className="rounded-full border border-[rgba(1,90,242,0.12)] bg-white px-3 py-1 text-xs font-medium uppercase tracking-[0.16em] text-[var(--color-primary-dark)]">
                            {event.status}
                          </div>
                          <button
                            type="button"
                            onClick={() => startEditEvent(event)}
                            className="rounded-full border border-[var(--line)] bg-white px-3 py-1 text-xs font-medium text-[var(--color-text-dark)]"
                          >
                            Editar
                          </button>
                          <button
                            type="button"
                            onClick={() => void handleDeleteEvent(event)}
                            className="rounded-full border border-[rgba(208,41,19,0.16)] bg-[rgba(208,41,19,0.06)] px-3 py-1 text-xs font-medium text-[var(--color-accent-red)]"
                          >
                            Eliminar
                          </button>
                        </div>
                      </div>
                    </article>
                  ))}
                  {!isLoadingEvents && events.length === 0 ? (
                    <p className="text-sm text-[var(--muted)]">Aun no tienes eventos creados.</p>
                  ) : null}
                </div>
              </div>
            ) : null}

            {activeSection === 'create-event' ? (
              <form className="space-y-5" onSubmit={handleSaveEvent}>
                <div>
                  <h2 className="text-2xl font-semibold text-[var(--color-text-dark)]">
                    {editingEventId ? 'Editar evento' : 'Crear un nuevo evento'}
                  </h2>
                  <p className="mt-1 text-sm text-[var(--muted)]">
                    {editingEventId
                      ? 'Actualiza el contenido del evento y guarda los cambios.'
                      : 'Crea el evento y define al menos un tipo de entrada.'}
                  </p>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <input
                    required
                    placeholder="Titulo"
                    value={eventForm.title}
                    onChange={(event) => setEventForm((current) => ({ ...current, title: event.target.value }))}
                    className="rounded-2xl border border-[var(--line)] px-4 py-3 text-sm outline-none"
                  />
                  <select
                    value={eventForm.category}
                    onChange={(event) =>
                      setEventForm((current) => ({
                        ...current,
                        category: event.target.value as EventCategory,
                      }))
                    }
                    className="rounded-2xl border border-[var(--line)] px-4 py-3 text-sm outline-none"
                  >
                    {eventCategories.map((category) => (
                      <option key={category} value={category}>
                        {category}
                      </option>
                    ))}
                  </select>
                  <input
                    required
                    type="datetime-local"
                    value={eventForm.date}
                    onChange={(event) => setEventForm((current) => ({ ...current, date: event.target.value }))}
                    className="rounded-2xl border border-[var(--line)] px-4 py-3 text-sm outline-none"
                  />
                  <select
                    value={eventForm.status}
                    onChange={(event) =>
                      setEventForm((current) => ({
                        ...current,
                        status: event.target.value as EventStatus,
                      }))
                    }
                    className="rounded-2xl border border-[var(--line)] px-4 py-3 text-sm outline-none"
                  >
                    {eventStatuses.map((status) => (
                      <option key={status} value={status}>
                        {status}
                      </option>
                    ))}
                  </select>
                  <input
                    required
                    placeholder="Venue"
                    value={eventForm.venue}
                    onChange={(event) => setEventForm((current) => ({ ...current, venue: event.target.value }))}
                    className="rounded-2xl border border-[var(--line)] px-4 py-3 text-sm outline-none"
                  />
                  <input
                    required
                    placeholder="Ubicacion. Ej: Cusco, Cusco"
                    value={eventForm.location}
                    onChange={(event) => setEventForm((current) => ({ ...current, location: event.target.value }))}
                    className="rounded-2xl border border-[var(--line)] px-4 py-3 text-sm outline-none"
                  />
                  <input
                    required
                    type="number"
                    min="1"
                    placeholder="Capacidad"
                    value={eventForm.capacity}
                    onChange={(event) =>
                      setEventForm((current) => ({ ...current, capacity: Number(event.target.value) }))
                    }
                    className="rounded-2xl border border-[var(--line)] px-4 py-3 text-sm outline-none"
                  />
                  <label className="flex items-center gap-3 rounded-2xl border border-[var(--line)] px-4 py-3 text-sm">
                    <input
                      type="checkbox"
                      checked={eventForm.showInCarousel}
                      onChange={(event) =>
                        setEventForm((current) => ({ ...current, showInCarousel: event.target.checked }))
                      }
                    />
                    Mostrar en carrusel
                  </label>
                </div>

                <textarea
                  required
                  placeholder="Extracto"
                  value={eventForm.excerpt}
                  onChange={(event) => setEventForm((current) => ({ ...current, excerpt: event.target.value }))}
                  className="min-h-24 w-full rounded-2xl border border-[var(--line)] px-4 py-3 text-sm outline-none"
                />
                <textarea
                  required
                  placeholder="Descripcion"
                  value={eventForm.description}
                  onChange={(event) =>
                    setEventForm((current) => ({ ...current, description: event.target.value }))
                  }
                  className="min-h-32 w-full rounded-2xl border border-[var(--line)] px-4 py-3 text-sm outline-none"
                />

                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <input
                      placeholder="URL imagen principal"
                      value={eventForm.image}
                      onChange={(event) => setEventForm((current) => ({ ...current, image: event.target.value }))}
                      className="w-full rounded-2xl border border-[var(--line)] px-4 py-3 text-sm outline-none"
                    />
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(event) => {
                        const file = event.target.files?.[0]
                        if (file) {
                          void handleImageUpload(file, (value) =>
                            setEventForm((current) => ({ ...current, image: value })),
                          )
                        }
                      }}
                      className="block w-full text-sm text-[var(--muted)]"
                    />
                  </div>
                  <div className="space-y-2">
                    <input
                      placeholder="URL imagen carrusel"
                      value={eventForm.carouselImage ?? ''}
                      onChange={(event) =>
                        setEventForm((current) => ({ ...current, carouselImage: event.target.value }))
                      }
                      className="w-full rounded-2xl border border-[var(--line)] px-4 py-3 text-sm outline-none"
                    />
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(event) => {
                        const file = event.target.files?.[0]
                        if (file) {
                          void handleImageUpload(file, (value) =>
                            setEventForm((current) => ({ ...current, carouselImage: value })),
                          )
                        }
                      }}
                      className="block w-full text-sm text-[var(--muted)]"
                    />
                  </div>
                </div>

                <div className="rounded-[24px] border border-[var(--line)] bg-[rgba(1,90,242,0.03)] p-4">
                  <div className="mb-3 flex items-center justify-between">
                    <h3 className="font-semibold text-[var(--color-text-dark)]">Entradas</h3>
                    <button
                      type="button"
                      onClick={() =>
                        setEventForm((current) => ({
                          ...current,
                          ticketTypes: [
                            ...current.ticketTypes,
                            { name: '', accessType: 'regular', price: 0, stock: 0 },
                          ],
                        }))
                      }
                      className="rounded-full border border-[var(--line)] px-3 py-1 text-xs font-medium"
                    >
                      Agregar entrada
                    </button>
                  </div>
                  <div className="space-y-3">
                    {eventForm.ticketTypes.map((ticketType, index) => (
                      <div key={index} className="grid gap-3 sm:grid-cols-4">
                        <input
                          required
                          placeholder="Nombre"
                          value={ticketType.name}
                          onChange={(event) => updateTicketType(index, 'name', event.target.value)}
                          className="rounded-2xl border border-[var(--line)] px-4 py-3 text-sm outline-none"
                        />
                        <select
                          value={ticketType.accessType}
                          onChange={(event) =>
                            updateTicketType(index, 'accessType', event.target.value as TicketAccessType)
                          }
                          className="rounded-2xl border border-[var(--line)] px-4 py-3 text-sm outline-none"
                        >
                          {accessTypes.map((accessType) => (
                            <option key={accessType} value={accessType}>
                              {accessType}
                            </option>
                          ))}
                        </select>
                        <input
                          required
                          type="number"
                          min="0"
                          placeholder="Precio"
                          value={ticketType.price}
                          onChange={(event) => updateTicketType(index, 'price', Number(event.target.value))}
                          className="rounded-2xl border border-[var(--line)] px-4 py-3 text-sm outline-none"
                        />
                        <input
                          required
                          type="number"
                          min="0"
                          placeholder="Stock"
                          value={ticketType.stock}
                          onChange={(event) => updateTicketType(index, 'stock', Number(event.target.value))}
                          className="rounded-2xl border border-[var(--line)] px-4 py-3 text-sm outline-none"
                        />
                      </div>
                    ))}
                  </div>
                </div>

                <div className="flex flex-wrap gap-3">
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="rounded-2xl bg-[linear-gradient(135deg,_#015AF2_0%,_#04A9FA_100%)] px-5 py-3 text-sm font-semibold text-white disabled:opacity-70"
                  >
                    {isSubmitting
                      ? 'Guardando...'
                      : editingEventId
                        ? 'Guardar cambios'
                        : 'Crear evento'}
                  </button>
                  {editingEventId ? (
                    <button
                      type="button"
                      onClick={resetEventEditor}
                      className="rounded-2xl border border-[var(--line)] bg-white px-5 py-3 text-sm font-medium text-[var(--color-text-dark)]"
                    >
                      Cancelar edicion
                    </button>
                  ) : null}
                </div>
              </form>
            ) : null}

            {activeSection === 'artist' ? (
              <form className="space-y-5" onSubmit={handleCreateArtist}>
                <div>
                  <h2 className="text-2xl font-semibold text-[var(--color-text-dark)]">Registrar artista</h2>
                </div>
                {editingArtistId ? (
                  <div className="rounded-2xl border border-[rgba(231,220,23,0.28)] bg-[rgba(231,220,23,0.12)] px-4 py-3 text-sm text-[var(--color-text-dark)]">
                    Puedes cargar un artista al formulario, pero el contrato backend aun no tiene endpoint para guardar la actualizacion.
                  </div>
                ) : null}
                <div className="grid gap-4 sm:grid-cols-2">
                  <input required placeholder="Nombre" value={artistForm.name} onChange={(event) => setArtistForm((current) => ({ ...current, name: event.target.value }))} className="rounded-2xl border border-[var(--line)] px-4 py-3 text-sm outline-none" />
                  <input required placeholder="Genero" value={artistForm.genre} onChange={(event) => setArtistForm((current) => ({ ...current, genre: event.target.value }))} className="rounded-2xl border border-[var(--line)] px-4 py-3 text-sm outline-none" />
                  <input required placeholder="Ciudad" value={artistForm.city} onChange={(event) => setArtistForm((current) => ({ ...current, city: event.target.value }))} className="rounded-2xl border border-[var(--line)] px-4 py-3 text-sm outline-none" />
                  <input placeholder="Instagram" value={artistForm.instagram ?? ''} onChange={(event) => setArtistForm((current) => ({ ...current, instagram: event.target.value }))} className="rounded-2xl border border-[var(--line)] px-4 py-3 text-sm outline-none" />
                </div>
                <textarea required placeholder="Descripcion corta" value={artistForm.claim} onChange={(event) => setArtistForm((current) => ({ ...current, claim: event.target.value }))} className="min-h-28 w-full rounded-2xl border border-[var(--line)] px-4 py-3 text-sm outline-none" />
                <div className="space-y-2">
                  <input placeholder="URL imagen" value={artistForm.image} onChange={(event) => setArtistForm((current) => ({ ...current, image: event.target.value }))} className="w-full rounded-2xl border border-[var(--line)] px-4 py-3 text-sm outline-none" />
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(event) => {
                      const file = event.target.files?.[0]
                      if (file) {
                        void handleImageUpload(file, (value) =>
                          setArtistForm((current) => ({ ...current, image: value })),
                        )
                      }
                    }}
                    className="block w-full text-sm text-[var(--muted)]"
                  />
                </div>
                <div className="flex flex-wrap gap-3">
                  <button type="submit" disabled={isSubmitting} className="rounded-2xl bg-[linear-gradient(135deg,_#015AF2_0%,_#04A9FA_100%)] px-5 py-3 text-sm font-semibold text-white disabled:opacity-70">
                    {isSubmitting ? 'Registrando...' : editingArtistId ? 'Actualizacion no disponible' : 'Registrar artista'}
                  </button>
                  {editingArtistId ? (
                    <button
                      type="button"
                      onClick={resetArtistEditor}
                      className="rounded-2xl border border-[var(--line)] bg-white px-5 py-3 text-sm font-medium text-[var(--color-text-dark)]"
                    >
                      Cancelar edicion
                    </button>
                  ) : null}
                </div>

                <div className="rounded-[24px] border border-[var(--line)] bg-[rgba(1,90,242,0.03)] p-4">
                  <div className="mb-3 flex items-center justify-between">
                    <h3 className="font-semibold text-[var(--color-text-dark)]">Lista de artistas creados</h3>
                    <span className="text-xs uppercase tracking-[0.16em] text-[var(--muted)]">
                      {artists.length} artistas
                    </span>
                  </div>
                  <div className="grid gap-3">
                    {artists.map((artist) => (
                      <div
                        key={artist.id}
                        className="flex flex-col gap-3 rounded-2xl border border-[var(--line)] bg-white px-4 py-3 sm:flex-row sm:items-center sm:justify-between"
                      >
                        <div>
                          <p className="font-medium text-[var(--color-text-dark)]">{artist.name}</p>
                          <p className="mt-1 text-sm text-[var(--muted)]">
                            {artist.genre} · {artist.city}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => startEditArtist(artist)}
                          className="rounded-full border border-[var(--line)] bg-[rgba(1,90,242,0.04)] px-3 py-1 text-xs font-medium text-[var(--color-primary-dark)]"
                        >
                          Editar
                        </button>
                      </div>
                    ))}
                    {artists.length === 0 ? (
                      <p className="text-sm text-[var(--muted)]">No hay artistas cargados todavia.</p>
                    ) : null}
                  </div>
                </div>
              </form>
            ) : null}

            {activeSection === 'partner' ? (
              <form className="space-y-5" onSubmit={handleCreatePartner}>
                <div>
                  <h2 className="text-2xl font-semibold text-[var(--color-text-dark)]">Registrar logo o partner</h2>
                </div>
                {editingPartnerId ? (
                  <div className="rounded-2xl border border-[rgba(231,220,23,0.28)] bg-[rgba(231,220,23,0.12)] px-4 py-3 text-sm text-[var(--color-text-dark)]">
                    Puedes cargar un partner al formulario, pero el contrato backend aun no tiene endpoint para guardar la actualizacion.
                  </div>
                ) : null}
                <div className="grid gap-4 sm:grid-cols-2">
                  <input required placeholder="Nombre" value={partnerForm.name} onChange={(event) => setPartnerForm((current) => ({ ...current, name: event.target.value }))} className="rounded-2xl border border-[var(--line)] px-4 py-3 text-sm outline-none" />
                  <select value={partnerForm.category} onChange={(event) => setPartnerForm((current) => ({ ...current, category: event.target.value as PartnerCategory }))} className="rounded-2xl border border-[var(--line)] px-4 py-3 text-sm outline-none">
                    {partnerCategories.map((category) => (
                      <option key={category} value={category}>
                        {category}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="space-y-2">
                  <input required placeholder="URL logo" value={partnerForm.logo} onChange={(event) => setPartnerForm((current) => ({ ...current, logo: event.target.value }))} className="w-full rounded-2xl border border-[var(--line)] px-4 py-3 text-sm outline-none" />
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(event) => {
                      const file = event.target.files?.[0]
                      if (file) {
                        void handleImageUpload(file, (value) =>
                          setPartnerForm((current) => ({ ...current, logo: value })),
                        )
                      }
                    }}
                    className="block w-full text-sm text-[var(--muted)]"
                  />
                </div>
                <div className="flex flex-wrap gap-3">
                  <button type="submit" disabled={isSubmitting} className="rounded-2xl bg-[linear-gradient(135deg,_#015AF2_0%,_#04A9FA_100%)] px-5 py-3 text-sm font-semibold text-white disabled:opacity-70">
                    {isSubmitting ? 'Registrando...' : editingPartnerId ? 'Actualizacion no disponible' : 'Registrar partner'}
                  </button>
                  {editingPartnerId ? (
                    <button
                      type="button"
                      onClick={resetPartnerEditor}
                      className="rounded-2xl border border-[var(--line)] bg-white px-5 py-3 text-sm font-medium text-[var(--color-text-dark)]"
                    >
                      Cancelar edicion
                    </button>
                  ) : null}
                </div>

                <div className="rounded-[24px] border border-[var(--line)] bg-[rgba(1,90,242,0.03)] p-4">
                  <div className="mb-3 flex items-center justify-between">
                    <h3 className="font-semibold text-[var(--color-text-dark)]">Lista de logos o partners</h3>
                    <span className="text-xs uppercase tracking-[0.16em] text-[var(--muted)]">
                      {partners.length} partners
                    </span>
                  </div>
                  <div className="grid gap-3">
                    {partners.map((partner) => (
                      <div
                        key={partner.id}
                        className="flex flex-col gap-3 rounded-2xl border border-[var(--line)] bg-white px-4 py-3 sm:flex-row sm:items-center sm:justify-between"
                      >
                        <div>
                          <p className="font-medium text-[var(--color-text-dark)]">{partner.name}</p>
                          <p className="mt-1 text-sm text-[var(--muted)]">{partner.type}</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => startEditPartner(partner)}
                          className="rounded-full border border-[var(--line)] bg-[rgba(1,90,242,0.04)] px-3 py-1 text-xs font-medium text-[var(--color-primary-dark)]"
                        >
                          Editar
                        </button>
                      </div>
                    ))}
                    {partners.length === 0 ? (
                      <p className="text-sm text-[var(--muted)]">No hay partners cargados todavia.</p>
                    ) : null}
                  </div>
                </div>
              </form>
            ) : null}

            {activeSection === 'courtesy' ? (
              <div className="space-y-5">
                <form className="space-y-4" onSubmit={handleCreateCourtesy}>
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                    <div>
                      <h2 className="text-2xl font-semibold text-[var(--color-text-dark)]">Entradas de cortesia</h2>
                      <p className="mt-1 text-sm text-[var(--muted)]">
                        Primero selecciona un evento para ver su listado.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setIsCourtesyModalOpen(true)}
                      className="rounded-2xl bg-[linear-gradient(135deg,_#015AF2_0%,_#04A9FA_100%)] px-5 py-3 text-sm font-semibold text-white"
                    >
                      Generar cortesia
                    </button>
                  </div>
                </form>

                <div>
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <h3 className="text-lg font-semibold text-[var(--color-text-dark)]">Cortesias generadas</h3>
                    <div className="flex flex-wrap items-center gap-3">
                      <select
                        value={courtesyFilterEventId}
                        onChange={(event) => {
                          setCourtesyFilterEventId(event.target.value)
                          setCourtesyPage(1)
                          setSelectedCourtesyIds([])
                        }}
                        className="rounded-2xl border border-[var(--line)] bg-white px-3 py-2 text-sm outline-none"
                      >
                        <option value="">Filtrar por evento</option>
                        {events.map((event) => (
                          <option key={event.id} value={event.id}>
                            {event.title}
                          </option>
                        ))}
                      </select>
                      <button
                        type="button"
                        disabled={!courtesyFilterEventId || visibleCourtesyIds.length === 0}
                        onClick={toggleVisibleCourtesySelection}
                        className="rounded-2xl border border-[var(--line)] bg-white px-4 py-2 text-sm font-medium text-[var(--color-text-dark)] disabled:opacity-50"
                      >
                        {allVisibleCourtesySelected ? 'Quitar pagina' : 'Seleccionar pagina'}
                      </button>
                      <button
                        type="button"
                        disabled={selectedCourtesyIds.length === 0 || isSubmitting}
                        onClick={() => void handleDownloadCourtesyZip()}
                        className="rounded-2xl bg-[linear-gradient(135deg,_#015AF2_0%,_#04A9FA_100%)] px-4 py-2 text-sm font-semibold text-white disabled:opacity-50"
                      >
                        Descargar ZIP
                      </button>
                      <label className="text-sm text-[var(--muted)]">Mostrar</label>
                      <select
                        value={courtesyPageSize}
                        onChange={(event) => {
                          setCourtesyPageSize(Number(event.target.value))
                          setCourtesyPage(1)
                        }}
                        className="rounded-2xl border border-[var(--line)] bg-white px-3 py-2 text-sm outline-none"
                      >
                        {[10, 20, 50, 100].map((size) => (
                          <option key={size} value={size}>
                            {size}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                  {isLoadingCourtesy ? <p className="mt-2 text-sm text-[var(--muted)]">Cargando cortesias...</p> : null}
                  {!isLoadingCourtesy && !courtesyFilterEventId ? (
                    <div className="mt-3 rounded-2xl border border-[var(--line)] bg-[rgba(1,90,242,0.03)] px-4 py-6 text-sm text-[var(--muted)]">
                      Selecciona un evento para mostrar sus entradas de cortesia.
                    </div>
                  ) : null}
                  <div className="mt-3 overflow-hidden rounded-[24px] border border-[var(--line)] bg-white">
                    <div className="hidden grid-cols-[56px_minmax(0,2.2fr)_minmax(0,1.2fr)_110px_120px_190px] items-center gap-3 border-b border-[var(--line)] bg-[rgba(1,90,242,0.04)] px-4 py-3 text-xs font-semibold uppercase tracking-[0.16em] text-[var(--muted)] lg:grid">
                      <span>Select</span>
                      <span>Evento</span>
                      <span>Codigo</span>
                      <span>Secuencia</span>
                      <span>Estado</span>
                      <span>Emitido</span>
                    </div>
                    <div className="divide-y divide-[var(--line)]">
                      {paginatedCourtesyTickets.map((ticket) => (
                        <div
                          key={ticket.id}
                          className="px-4 py-4 text-sm transition hover:bg-[rgba(1,90,242,0.02)]"
                        >
                          <div className="hidden grid-cols-[56px_minmax(0,2.2fr)_minmax(0,1.2fr)_110px_120px_190px] items-center gap-3 lg:grid">
                            <div className="flex justify-center">
                              <input
                                type="checkbox"
                                checked={selectedCourtesyIds.includes(ticket.id)}
                                onChange={() => toggleCourtesySelection(ticket.id)}
                              />
                            </div>
                            <div className="min-w-0">
                              <p className="truncate font-medium text-[var(--color-text-dark)]">
                                {ticket.eventTitle}
                              </p>
                              <p className="truncate text-xs text-[var(--muted)]">
                                {ticket.ticketTypeName}
                              </p>
                            </div>
                            <p className="truncate text-[var(--muted)]">{ticket.code}</p>
                            <p className="text-[var(--muted)]">{ticket.courtesySequence ?? '-'}</p>
                            <div>
                              <span
                                className={`inline-flex rounded-full border px-3 py-1 text-xs font-medium uppercase tracking-[0.16em] ${getCourtesyStatusBadgeClass(ticket.status)}`}
                              >
                                {getCourtesyStatusLabel(ticket.status)}
                              </span>
                            </div>
                            <p className="text-[var(--muted)]">
                              {new Date(ticket.issuedAt).toLocaleString('es-PE')}
                            </p>
                          </div>

                          <label className="flex items-start gap-3 lg:hidden">
                            <input
                              type="checkbox"
                              checked={selectedCourtesyIds.includes(ticket.id)}
                              onChange={() => toggleCourtesySelection(ticket.id)}
                              className="mt-1"
                            />
                            <div className="min-w-0 flex-1">
                              <div className="flex flex-wrap items-center gap-2">
                                <p className="font-medium text-[var(--color-text-dark)]">
                                  {ticket.eventTitle}
                                </p>
                                <span
                                  className={`rounded-full border px-3 py-1 text-xs font-medium uppercase tracking-[0.16em] ${getCourtesyStatusBadgeClass(ticket.status)}`}
                                >
                                  {getCourtesyStatusLabel(ticket.status)}
                                </span>
                              </div>
                              <div className="mt-2 grid gap-1 text-[var(--muted)] sm:grid-cols-2">
                                <p>{ticket.code}</p>
                                <p>{ticket.ticketTypeName}</p>
                                <p>Secuencia: {ticket.courtesySequence ?? '-'}</p>
                                <p>{new Date(ticket.issuedAt).toLocaleString('es-PE')}</p>
                              </div>
                            </div>
                          </label>
                        </div>
                      ))}
                    </div>
                  </div>
                  {!isLoadingCourtesy && courtesyFilterEventId && filteredCourtesyTickets.length === 0 ? (
                    <p className="mt-3 text-sm text-[var(--muted)]">
                      No hay entradas de cortesia para el evento seleccionado.
                    </p>
                  ) : null}
                  {!isLoadingCourtesy && courtesyFilterEventId && filteredCourtesyTickets.length > 0 ? (
                    <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                      <p className="text-sm text-[var(--muted)]">
                        Pagina {courtesyPage} de {courtesyTotalPages} · {selectedCourtesyIds.length} seleccionadas
                      </p>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          disabled={courtesyPage === 1}
                          onClick={() => setCourtesyPage((current) => Math.max(1, current - 1))}
                          className="rounded-2xl border border-[var(--line)] bg-white px-4 py-2 text-sm font-medium text-[var(--color-text-dark)] disabled:opacity-50"
                        >
                          Anterior
                        </button>
                        <button
                          type="button"
                          disabled={courtesyPage === courtesyTotalPages}
                          onClick={() =>
                            setCourtesyPage((current) => Math.min(courtesyTotalPages, current + 1))
                          }
                          className="rounded-2xl border border-[var(--line)] bg-white px-4 py-2 text-sm font-medium text-[var(--color-text-dark)] disabled:opacity-50"
                        >
                          Siguiente
                        </button>
                      </div>
                    </div>
                  ) : null}
                </div>
              </div>
            ) : null}

            {activeSection === 'courtesy' && isCourtesyModalOpen ? (
              <div className="fixed inset-0 z-50 flex items-center justify-center bg-[rgba(34,28,35,0.44)] px-4">
                <div className="w-full max-w-lg rounded-[28px] border border-[var(--line)] bg-white p-6 shadow-2xl shadow-[rgba(1,90,242,0.18)]">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <h3 className="text-xl font-semibold text-[var(--color-text-dark)]">
                        Generar entradas de cortesia
                      </h3>
                      <p className="mt-1 text-sm text-[var(--muted)]">
                        Crea el lote desde un modal separado para evitar errores de uso.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={closeCourtesyModal}
                      className="rounded-full border border-[var(--line)] px-3 py-1 text-sm text-[var(--muted)]"
                    >
                      Cerrar
                    </button>
                  </div>

                  <form className="mt-6 space-y-4" onSubmit={handleCreateCourtesy}>
                    <select
                      required
                      value={courtesyForm.eventId}
                      onChange={(event) =>
                        setCourtesyForm((current) => ({ ...current, eventId: event.target.value }))
                      }
                      className="w-full rounded-2xl border border-[var(--line)] px-4 py-3 text-sm outline-none"
                    >
                      <option value="">Selecciona un evento</option>
                      {events.map((event) => (
                        <option key={event.id} value={event.id}>
                          {event.title}
                        </option>
                      ))}
                    </select>
                    <input
                      required
                      type="number"
                      min="1"
                      value={courtesyForm.quantity}
                      onChange={(event) =>
                        setCourtesyForm((current) => ({
                          ...current,
                          quantity: Number(event.target.value),
                        }))
                      }
                      className="w-full rounded-2xl border border-[var(--line)] px-4 py-3 text-sm outline-none"
                    />
                    <div className="flex gap-3">
                      <button
                        type="submit"
                        disabled={isSubmitting}
                        className="rounded-2xl bg-[linear-gradient(135deg,_#015AF2_0%,_#04A9FA_100%)] px-5 py-3 text-sm font-semibold text-white disabled:opacity-70"
                      >
                        {isSubmitting ? 'Generando...' : 'Generar cortesia'}
                      </button>
                      <button
                        type="button"
                        onClick={closeCourtesyModal}
                        className="rounded-2xl border border-[var(--line)] bg-white px-5 py-3 text-sm font-medium text-[var(--color-text-dark)]"
                      >
                        Cancelar
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            ) : null}

            {activeSection === 'validate' ? (
              <div className="rounded-[24px] border border-[var(--line)] bg-[rgba(1,90,242,0.03)] p-5 text-sm text-[var(--muted)]">
                La validacion se abre en pantalla completa para uso movil.
              </div>
            ) : null}
          </section>
        </div>
      </div>

      {activeSection === 'validate' ? (
        <div className="fixed inset-0 z-50 bg-[#050816] text-white">
          <div className="absolute inset-0">
            <video
              ref={videoRef}
              autoPlay
              muted
              playsInline
              className="h-full w-full object-cover"
            />
            <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(5,8,22,0.74)_0%,rgba(5,8,22,0.16)_30%,rgba(5,8,22,0.12)_68%,rgba(5,8,22,0.92)_100%)]" />
            <div className="pointer-events-none absolute left-1/2 top-[18%] h-[min(42vh,340px)] w-[min(82vw,340px)] -translate-x-1/2 rounded-[32px] border-2 border-white/85 shadow-[0_0_0_9999px_rgba(5,8,22,0.30)]" />
          </div>

          <div className="relative flex h-full flex-col justify-between">
            <div className="flex items-start justify-between gap-4 px-4 pb-4 pt-6 sm:px-6">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.22em] text-white/70">
                  Validacion movil
                </p>
                <h2 className="mt-2 text-2xl font-semibold">Escaner de tickets</h2>
                <p className="mt-2 max-w-md text-sm text-white/75">
                  La camara se mantiene activa y valida automaticamente cuando detecta un QR.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveSection('events')}
                className="rounded-full border border-white/18 bg-white/10 px-4 py-2 text-sm font-medium text-white backdrop-blur"
              >
                Cerrar
              </button>
            </div>

            <div className="px-4 sm:px-6">
              {cameraError ? (
                <div className="mx-auto max-w-xl rounded-[24px] border border-[rgba(220,38,38,0.28)] bg-[rgba(220,38,38,0.18)] px-4 py-3 text-sm text-white">
                  {cameraError}
                </div>
              ) : null}
              {ticketValidation?.ticket ? (
                <div className="mx-auto mt-3 max-w-xl rounded-[24px] border border-white/12 bg-white/10 px-4 py-3 text-sm text-white/90 backdrop-blur">
                  Ultimo ticket: {ticketValidation.ticket.code} · {ticketValidation.ticket.ticketTypeName}
                </div>
              ) : null}
            </div>

            <div className="px-4 pb-5 sm:px-6">
              <form
                onSubmit={handleManualTicketSubmit}
                className="mx-auto max-w-3xl rounded-[28px] border border-white/12 bg-[rgba(5,8,22,0.74)] p-4 backdrop-blur-xl"
              >
                <p className="mb-3 text-xs font-semibold uppercase tracking-[0.18em] text-white/65">
                  Validacion manual
                </p>
                <div className="flex flex-col gap-3 sm:flex-row">
                  <input
                    placeholder="Ingresa o pega el codigo"
                    value={ticketCode}
                    onChange={(event) => setTicketCode(event.target.value)}
                    className="flex-1 rounded-2xl border border-white/12 bg-white/8 px-4 py-3 text-sm text-white outline-none placeholder:text-white/42"
                  />
                  <button
                    type="submit"
                    disabled={isSubmitting || !ticketCode.trim()}
                    className="rounded-2xl bg-[linear-gradient(135deg,_#16a34a_0%,_#22c55e_100%)] px-5 py-3 text-sm font-semibold text-white disabled:opacity-50"
                  >
                    Validar
                  </button>
                </div>
              </form>
            </div>
          </div>

          {scannerModal ? (
            <div className="absolute inset-0 flex items-center justify-center bg-[rgba(5,8,22,0.72)] px-4">
              <div
                className={`w-full max-w-lg rounded-[32px] border p-6 text-center shadow-2xl ${
                  scannerModal.tone === 'success'
                    ? 'border-[rgba(22,163,74,0.24)] bg-[rgba(22,163,74,0.14)] text-white'
                    : 'border-[rgba(220,38,38,0.28)] bg-[rgba(220,38,38,0.16)] text-white'
                }`}
              >
                <h3 className="text-3xl font-black tracking-tight">{scannerModal.title}</h3>
                <p className="mt-4 text-lg">{scannerModal.message}</p>
                {scannerModal.details?.length ? (
                  <div className="mt-5 space-y-2 text-sm text-white/86">
                    {scannerModal.details.map((detail) => (
                      <p key={detail}>{detail}</p>
                    ))}
                  </div>
                ) : null}
                <button
                  type="button"
                  onClick={() => setScannerModal(null)}
                  className="mt-6 rounded-2xl border border-white/22 bg-white/12 px-5 py-3 text-sm font-semibold text-white"
                >
                  Continuar
                </button>
              </div>
            </div>
          ) : null}
        </div>
      ) : null}
    </div>
  )
}
