import { apiClient, tokenStorage } from './apiClient'
import type { UploadImageResponse } from '../types/api'

const IMAGE_UPLOAD_URL =
  (import.meta.env.VITE_IMAGE_UPLOAD_URL as string | undefined) ??
  'https://sismas.pe/img_publicas/serviceimgeventos.php'

type LegacyUploadResponse =
  | string
  | {
      message?: string
      imageUrl?: string
      imagePath?: string
      ruta_destino?: string
      url?: string
      path?: string
    }

const normalizeImagePath = (value?: string) => {
  if (!value) {
    return ''
  }

  if (/^https?:\/\//i.test(value)) {
    return value
  }

  return apiClient.resolveUrl(value)
}

const toUploadResponse = (payload: LegacyUploadResponse): UploadImageResponse => {
  if (typeof payload === 'string') {
    const resolved = normalizeImagePath(payload)
    return {
      message: 'Archivo subido correctamente',
      imageUrl: resolved,
      imagePath: payload,
      ruta_destino: payload,
    }
  }

  const rawPath = payload.imagePath ?? payload.ruta_destino ?? payload.imageUrl ?? payload.url ?? payload.path ?? ''
  return {
    message: payload.message ?? 'Archivo subido correctamente',
    imageUrl: normalizeImagePath(payload.imageUrl ?? payload.url ?? rawPath),
    imagePath: rawPath,
    ruta_destino: payload.ruta_destino ?? rawPath,
  }
}

export const uploadService = {
  async uploadImage(file: File) {
    const accessToken = tokenStorage.getAccessToken()
    if (!accessToken) {
      throw new Error('No hay sesion activa para subir imagenes.')
    }

    const formData = new FormData()
    formData.append('imagen', file)

    const response = await fetch(IMAGE_UPLOAD_URL, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        Accept: 'application/json, text/plain, */*',
      },
      body: formData,
    })

    if (!response.ok) {
      throw new Error(`Error subiendo imagen (${response.status})`)
    }

    let payload: LegacyUploadResponse
    try {
      payload = (await response.json()) as LegacyUploadResponse
    } catch {
      payload = (await response.text()) as LegacyUploadResponse
    }

    return toUploadResponse(payload)
  },
}
