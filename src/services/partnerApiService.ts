import { privateApi } from './apiClient'
import type { CreatePartnerRequest, PartnerDto } from '../types/api'

export const partnerApiService = {
  createPartner(payload: CreatePartnerRequest) {
    return privateApi.request<PartnerDto>('/partners', {
      method: 'POST',
      body: payload,
    })
  },
}
