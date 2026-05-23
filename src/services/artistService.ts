import { artists } from '../data/mockData'
import { publicApi } from './apiClient'
import { mapArtistDtoToArtist } from './mappers'
import type { ArtistDto } from '../types/api'
import type { Artist } from '../types/event'

export const artistService = {
  async getArtists(): Promise<Artist[]> {
    try {
      const response = await publicApi.request<ArtistDto[]>('/artists')
      return response.map(mapArtistDtoToArtist)
    } catch {
      return artists
    }
  },
}
