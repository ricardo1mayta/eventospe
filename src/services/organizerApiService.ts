import { privateApi } from './apiClient'
import type {
  EventDto,
  SalesOrderDto,
  SalesSummaryDto,
  UpsertEventRequest,
} from '../types/api'

export const organizerApiService = {
  getEvents() {
    return privateApi.request<EventDto[]>('/organizer/events')
  },

  getEventById(id: string) {
    return privateApi.request<EventDto>(`/organizer/events/${id}`)
  },

  createEvent(payload: UpsertEventRequest) {
    return privateApi.request<EventDto>('/organizer/events', {
      method: 'POST',
      body: payload,
    })
  },

  updateEvent(id: string, payload: UpsertEventRequest) {
    return privateApi.request<EventDto>(`/organizer/events/${id}`, {
      method: 'PUT',
      body: payload,
    })
  },

  updateEventStatus(id: string, status: EventDto['status']) {
    return privateApi.request<EventDto>(`/organizer/events/${id}/status`, {
      method: 'PATCH',
      body: { status },
    })
  },

  deleteEvent(id: string) {
    return privateApi.request<void>(`/organizer/events/${id}`, {
      method: 'DELETE',
    })
  },

  getSalesSummary(eventId: string) {
    return privateApi.request<SalesSummaryDto>(`/organizer/events/${eventId}/sales-summary`)
  },

  getEventOrders(eventId: string) {
    return privateApi.request<SalesOrderDto[]>(`/organizer/events/${eventId}/orders`)
  },

  getDashboardSummary() {
    return privateApi.request<SalesSummaryDto>('/organizer/dashboard/summary')
  },
}

