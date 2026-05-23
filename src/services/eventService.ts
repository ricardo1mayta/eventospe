import { publicApi } from './apiClient'
import { mapEventDtoToEvent } from './mappers'
import type { EventCategory, EventDto, PaginatedResponse } from '../types/api'
import type { Event, EventFilters } from '../types/event'

const buildEventsPath = (filters: EventFilters) => {
  const searchParams = new URLSearchParams()

  if (filters.category) {
    searchParams.set('category', filters.category)
  }
  if (filters.date) {
    searchParams.set('date', filters.date)
  }
  if (filters.maxPrice) {
    searchParams.set('maxPrice', String(filters.maxPrice))
  }
  if (filters.search) {
    searchParams.set('search', filters.search)
  }

  const query = searchParams.toString()
  return query ? `/events?${query}` : '/events'
}

export const eventService = {
  async getEvents(filters: EventFilters): Promise<Event[]> {
    const response = await publicApi.request<PaginatedResponse<EventDto>>(buildEventsPath(filters), {
      method: 'GET',
    })

    let mappedEvents = response.items.map(mapEventDtoToEvent)

    if (filters.department) {
      mappedEvents = mappedEvents.filter((event) => event.department === filters.department)
    }

    return mappedEvents
  },

  async getEventById(id: string): Promise<Event | null> {
    const response = await publicApi.request<EventDto>(`/events/${id}`)
    return mapEventDtoToEvent(response)
  },

  async getCategories(): Promise<string[]> {
    const response = await publicApi.request<PaginatedResponse<EventDto>>('/events')
    return [...new Set(response.items.map((event) => event.category as EventCategory))]
  },
}
