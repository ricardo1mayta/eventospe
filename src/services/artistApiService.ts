import { privateApi } from './apiClient'
import type { ArtistDto, CreateArtistRequest } from '../types/api'

export const artistApiService = {
  createArtist(payload: CreateArtistRequest) {
    return privateApi.request<ArtistDto>('/artists', {
      method: 'POST',
      body: payload,
    })
  },
}
