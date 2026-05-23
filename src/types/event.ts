export interface TicketType {
  id: string
  name: string
  price: number
  currency: 'PEN'
  available: number
  accessType?: 'regular' | 'vip' | 'courtesy'
  stock?: number
  sold?: number
}

export interface Event {
  id: string
  name: string
  category: string
  date: string
  venue: string
  department: string
  city: string
  description: string
  imageUrl: string
  carouselImageUrl?: string | null
  showInCarousel?: boolean
  organizerId: string
  artistIds: string[]
  ticketTypes: TicketType[]
}

export interface Organizer {
  id: string
  name: string
  type: 'Organizador' | 'Promotor' | 'Aliado' | 'Productora'
  imageUrl: string
}

export interface Artist {
  id: string
  name: string
  genre: string
  city: string
  bio: string
  instagram: string
  imageUrl: string
}

export interface EventFilters {
  search: string
  category: string
  department: string
  date: string
  maxPrice: number
}
