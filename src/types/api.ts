export type UserRole = 'customer' | 'organizer' | 'admin'
export type PaymentMethod = 'card' | 'yape' | 'paypal'
export type EventCategory =
  | 'Concierto'
  | 'Festival'
  | 'Teatro'
  | 'Deportes'
  | 'Experiencia'
export type EventStatus = 'draft' | 'published' | 'sold-out' | 'cancelled'
export type PartnerCategory = 'Organizador' | 'Productora' | 'Promotor' | 'Aliado'
export type TicketAccessType = 'regular' | 'vip' | 'courtesy'
export type TicketStatus = 'issued' | 'used' | 'cancelled'
export type OrderStatus = 'pending' | 'paid' | 'failed' | 'cancelled'
export type TicketDownloadFormat = 'pdf' | 'png'
export type CourtesyEmailStatus = 'pending' | 'sent' | 'failed'

export type PaginatedResponse<T> = {
  items: T[]
  total: number
  page: number
  pageSize: number
}

export type ApiErrorResponse = {
  message: string
  code: string
  details?: Record<string, string[]>
}

export type TicketValidationErrorResponse = {
  message: string
  code: string
  ticket: {
    id: string
  }
}

export type AuthUserDto = {
  id: string
  name: string
  dni: string
  email: string
  role: UserRole
  emailVerified: boolean
}

export type AuthResponseDto = {
  accessToken: string
  refreshToken: string
  user: AuthUserDto
}

export type TicketTypeDto = {
  id: string
  name: string
  accessType: TicketAccessType
  price: number
  stock: number
  sold: number
}

export type EventDto = {
  id: string
  ownerId: string
  title: string
  category: EventCategory
  status: EventStatus
  date: string
  location: string
  venue: string
  image: string
  carouselImage: string | null
  showInCarousel: boolean
  excerpt: string
  description: string
  capacity: number
  basePrice: number
  featured: boolean
  tags: string[]
  ticketTypes: TicketTypeDto[]
  createdAt: string
  updatedAt: string
}

export type ArtistDto = {
  id: string
  name: string
  genre: string
  city: string
  claim: string
  instagram: string | null
  image: string
  featured: boolean
  createdAt: string
  updatedAt: string
}

export type PartnerDto = {
  id: string
  name: string
  category: PartnerCategory
  logo: string
  featured: boolean
  createdAt: string
  updatedAt: string
}

export type OrderItemDto = {
  eventId: string
  eventTitle: string
  ticketTypeId: string
  ticketTypeName: string
  accessType: TicketAccessType
  unitPrice: number
  quantity: number
  subtotal: number
}

export type OrderDto = {
  id: string
  buyerId: string
  paymentMethod: string
  status: OrderStatus
  subtotal: number
  serviceFee: number
  total: number
  createdAt: string
  items: OrderItemDto[]
}

export type IssuedTicketDto = {
  id: string
  orderId: string
  orderItemId: string
  eventId: string
  eventTitle: string
  ticketTypeId: string
  ticketTypeName: string
  accessType: TicketAccessType
  code: string
  status: TicketStatus
  issuedAt: string
  downloadUrl: string
}

export type CourtesyTicketDto = {
  id: string
  eventId: string
  eventTitle: string
  venue: string
  location: string
  ticketTypeId: string
  ticketTypeName: string
  accessType: TicketAccessType
  code: string
  courtesySequence: number | null
  status: TicketStatus
  issuedAt: string
  downloadUrl: string
}

export type LoginRequest = {
  email: string
  password: string
}

export type RegisterRequest = {
  name: string
  dni: string
  email: string
  password: string
  role: UserRole
}

export type RegisterResponse = {
  message: string
  verificationId: string
  email: string
}

export type SendCodeRequest = {
  email: string
}

export type SendCodeResponse = {
  message: string
  verificationId: string
}

export type VerifyCodeRequest = {
  verificationId: string
  code: string
}

export type RefreshTokenRequest = {
  refreshToken: string
}

export type GetEventsQuery = {
  category?: EventCategory
  date?: string
  maxPrice?: number
  search?: string
  page?: number
  pageSize?: number
}

export type UpsertEventRequest = {
  title: string
  category: EventCategory
  status: EventStatus
  date: string
  location: string
  venue: string
  image: string
  carouselImage?: string | null
  showInCarousel: boolean
  excerpt: string
  description: string
  capacity: number
  tags?: string[]
  ticketTypes: {
    name: string
    accessType: TicketAccessType
    price: number
    stock: number
  }[]
}

export type SalesSummaryDto = {
  eventId: string
  soldTickets: number
  availableTickets: number
  grossRevenue: number
  platformFee: number
  netRevenue: number
  orderCount: number
  conversionRate: number | null
}

export type SalesOrderDto = {
  orderId: string
  buyerName: string
  buyerEmail: string
  paymentMethod: string
  total: number
  createdAt: string
  items: OrderItemDto[]
}

export type CreateArtistRequest = {
  name: string
  genre: string
  city: string
  claim: string
  instagram: string | null
  image: string
  featured: boolean
}

export type CreatePartnerRequest = {
  name: string
  category: PartnerCategory
  logo: string
  featured: boolean
}

export type UploadImageResponse = {
  message: string
  imageUrl: string
  imagePath: string
  ruta_destino: string
}

export type TicketCodeRequest = {
  code: string
}

export type TicketPreviewResponse = {
  valid: boolean
  ticket: {
    eventTitle: string
    ticketTypeName: string
    accessType: TicketAccessType
    status: TicketStatus
    buyerName: string | null
  } | null
}

export type TicketValidationResponse = {
  valid: boolean
  action: string
  ticket: {
    id: string
    orderId: string | null
    eventId: string
    eventTitle: string
    ticketTypeId: string
    ticketTypeName: string
    accessType: TicketAccessType
    code: string
    status: TicketStatus
    issuedAt: string
    usedAt: string | null
    buyerName: string | null
    buyerDni: string | null
    venue: string
    location: string
  }
}

export type CreateCourtesyTicketsRequest = {
  quantity: number
}

export type CreateCourtesyTicketsResponse = {
  message: string
  eventId: string
  eventTitle: string
  generated: number
  tickets: CourtesyTicketDto[]
}
