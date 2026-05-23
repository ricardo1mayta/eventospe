import { privateApi } from './apiClient'
import type {
  CourtesyTicketDto,
  CreateCourtesyTicketsRequest,
  CreateCourtesyTicketsResponse,
} from '../types/api'

export const courtesyService = {
  createCourtesyTickets(eventId: string, payload: CreateCourtesyTicketsRequest) {
    return privateApi.request<CreateCourtesyTicketsResponse>(
      `/organizer/events/${eventId}/courtesy-tickets`,
      {
        method: 'POST',
        body: payload,
      },
    )
  },

  getCourtesyTickets() {
    return privateApi.request<CourtesyTicketDto[]>('/organizer/courtesy-tickets')
  },

  downloadCourtesyZip(ticketIds: string[]) {
    return privateApi.download('/organizer/courtesy-tickets/download-zip', {
      method: 'POST',
      headers: {
        Accept: 'application/zip',
      },
      body: { ticketIds },
    })
  },
}
