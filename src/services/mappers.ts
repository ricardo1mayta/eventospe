import { apiClient } from './apiClient'
import type { ArtistDto, EventDto, PartnerDto } from '../types/api'
import type { Artist, Event, Organizer } from '../types/event'

const extractDepartment = (location: string) => {
  const [department] = location.split(',').map((part) => part.trim()).filter(Boolean)
  return department ?? location
}

const extractCity = (location: string) => {
  const parts = location.split(',').map((part) => part.trim()).filter(Boolean)
  return parts[1] ?? parts[0] ?? location
}

export const mapEventDtoToEvent = (event: EventDto): Event => ({
  id: event.id,
  name: event.title,
  category: event.category,
  date: event.date.slice(0, 10),
  venue: event.venue,
  department: extractDepartment(event.location),
  city: extractCity(event.location),
  description: event.excerpt || event.description,
  imageUrl: apiClient.resolveUrl(event.image),
  carouselImageUrl: event.carouselImage ? apiClient.resolveUrl(event.carouselImage) : null,
  showInCarousel: event.showInCarousel,
  organizerId: event.ownerId,
  artistIds: [],
  ticketTypes: event.ticketTypes.map((ticket) => ({
    id: ticket.id,
    name: ticket.name,
    price: ticket.price,
    currency: 'PEN',
    available: Math.max(ticket.stock - ticket.sold, 0),
    accessType: ticket.accessType,
    stock: ticket.stock,
    sold: ticket.sold,
  })),
})

export const mapArtistDtoToArtist = (artist: ArtistDto): Artist => ({
  id: artist.id,
  name: artist.name,
  genre: artist.genre,
  city: artist.city,
  bio: artist.claim,
  instagram: artist.instagram ?? '',
  imageUrl: apiClient.resolveUrl(artist.image),
})

export const mapPartnerDtoToOrganizer = (partner: PartnerDto): Organizer => ({
  id: partner.id,
  name: partner.name,
  type: partner.category,
  imageUrl: apiClient.resolveUrl(partner.logo),
})
