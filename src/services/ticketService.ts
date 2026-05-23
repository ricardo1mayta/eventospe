import { privateApi } from './apiClient'
import type { TicketCodeRequest, TicketPreviewResponse, TicketValidationResponse } from '../types/api'

export const ticketService = {
  previewTicket(payload: TicketCodeRequest) {
    return privateApi.request<TicketPreviewResponse>('/tickets/preview', {
      method: 'POST',
      body: payload,
    })
  },

  validateTicket(payload: TicketCodeRequest) {
    return privateApi.request<TicketValidationResponse>('/tickets/validate', {
      method: 'POST',
      body: payload,
    })
  },
}
