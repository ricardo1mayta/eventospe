import { organizers } from '../data/mockData'
import { publicApi } from './apiClient'
import { mapPartnerDtoToOrganizer } from './mappers'
import type { PartnerDto } from '../types/api'
import type { Organizer } from '../types/event'

export const organizerService = {
  async getOrganizers(): Promise<Organizer[]> {
    try {
      const response = await publicApi.request<PartnerDto[]>('/partners')
      return response.map(mapPartnerDtoToOrganizer)
    } catch {
      return organizers
    }
  },
}
