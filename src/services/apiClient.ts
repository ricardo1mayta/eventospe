import type {
  ApiErrorResponse,
  AuthResponseDto,
  TicketValidationErrorResponse,
} from '../types/api'
import { apiDebugStore } from './apiDebug'

const API_PUBLIC_ORIGIN =
  (import.meta.env.VITE_API_PUBLIC_ORIGIN as string | undefined) ?? 'https://beta.sismas.pe'
const ASSET_PUBLIC_ORIGIN =
  (import.meta.env.VITE_ASSET_PUBLIC_ORIGIN as string | undefined) ??
  'https://sismas.pe/img_publicas'
const API_BASE_URL =
  (import.meta.env.VITE_API_BASE_URL as string | undefined) ??
  (import.meta.env.DEV ? '/api' : API_PUBLIC_ORIGIN)
const ACCESS_TOKEN_KEY = 'mi-app.access-token'
const REFRESH_TOKEN_KEY = 'mi-app.refresh-token'

type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'

type RequestOptions = {
  method?: HttpMethod
  body?: BodyInit | object
  headers?: HeadersInit
  auth?: boolean
  signal?: AbortSignal
}

export class ApiError extends Error {
  status: number
  code: string
  details?: Record<string, string[]>
  ticket?: TicketValidationErrorResponse['ticket']

  constructor(status: number, payload: ApiErrorResponse | TicketValidationErrorResponse) {
    super(payload.message)
    this.name = 'ApiError'
    this.status = status
    this.code = payload.code
    if ('details' in payload) {
      this.details = payload.details
    }
    if ('ticket' in payload) {
      this.ticket = payload.ticket
    }
  }
}

const isBrowser = typeof window !== 'undefined'

const resolveHeaders = (body: RequestOptions['body'], headers?: HeadersInit) => {
  const resolvedHeaders = new Headers(headers)

  if (body && !(body instanceof FormData) && !(body instanceof Blob)) {
    resolvedHeaders.set('Content-Type', 'application/json')
  }

  return resolvedHeaders
}

const readStorage = (key: string) => {
  if (!isBrowser) {
    return null
  }

  return window.localStorage.getItem(key)
}

const writeStorage = (key: string, value: string | null) => {
  if (!isBrowser) {
    return
  }

  if (value === null) {
    window.localStorage.removeItem(key)
    return
  }

  window.localStorage.setItem(key, value)
}

const toBody = (body: RequestOptions['body']) => {
  if (!body || body instanceof FormData || body instanceof Blob || typeof body === 'string') {
    return body
  }

  return JSON.stringify(body)
}

const getRuntimeOrigin = () => {
  if (isBrowser) {
    return window.location.origin
  }

  return API_PUBLIC_ORIGIN
}

const resolveBaseUrl = (baseUrl: string) => {
  if (/^https?:\/\//i.test(baseUrl)) {
    return baseUrl
  }

  return new URL(baseUrl, getRuntimeOrigin()).toString()
}

const normalizeBaseUrl = (baseUrl: string) => baseUrl.replace(/\/+$/, '')
const normalizePath = (path: string) => path.replace(/^\/+/, '')

const joinAgainstBase = (baseUrl: string, path: string) =>
  `${normalizeBaseUrl(resolveBaseUrl(baseUrl))}/${normalizePath(path)}`

const joinUrl = (path: string) => joinAgainstBase(API_BASE_URL, path)

const parseErrorPayload = async (response: Response) => {
  try {
    return (await response.json()) as ApiErrorResponse | TicketValidationErrorResponse
  } catch {
    return {
      message: `Request failed with status ${response.status}`,
      code: 'HTTP_ERROR',
    } satisfies ApiErrorResponse
  }
}

const createDebugId = () => `${Date.now()}-${Math.random().toString(16).slice(2)}`
const getStartedAtFromId = (id: string) => Number(id.split('-')[0])

export const tokenStorage = {
  getAccessToken() {
    return readStorage(ACCESS_TOKEN_KEY)
  },
  getRefreshToken() {
    return readStorage(REFRESH_TOKEN_KEY)
  },
  setSession(session: Pick<AuthResponseDto, 'accessToken' | 'refreshToken'>) {
    writeStorage(ACCESS_TOKEN_KEY, session.accessToken)
    writeStorage(REFRESH_TOKEN_KEY, session.refreshToken)
  },
  clear() {
    writeStorage(ACCESS_TOKEN_KEY, null)
    writeStorage(REFRESH_TOKEN_KEY, null)
  },
}

export const apiClient = {
  baseUrl: API_BASE_URL,
  publicOrigin: API_PUBLIC_ORIGIN,
  assetOrigin: ASSET_PUBLIC_ORIGIN,

  resolveUrl(path: string) {
    if (/^https?:\/\//i.test(path)) {
      return path
    }

    return joinAgainstBase(ASSET_PUBLIC_ORIGIN, path)
  },

  async request<T>(path: string, options: RequestOptions = {}): Promise<T> {
    const headers = resolveHeaders(options.body, options.headers)
    const requestId = createDebugId()
    const method = options.method ?? 'GET'
    const requestUrl = joinUrl(path)

    apiDebugStore.add({
      id: requestId,
      method,
      url: requestUrl,
      visibility: options.auth ? 'private' : 'public',
      status: 'pending',
      startedAt: Date.now(),
    })

    if (options.auth) {
      const accessToken = tokenStorage.getAccessToken()
      if (accessToken) {
        headers.set('Authorization', `Bearer ${accessToken}`)
      }
    }

    try {
      const response = await fetch(requestUrl, {
        method,
        headers,
        body: toBody(options.body),
        signal: options.signal,
      })

      if (!response.ok) {
        const payload = await parseErrorPayload(response)
        apiDebugStore.update(requestId, {
          status: 'error',
          statusCode: response.status,
          finishedAt: Date.now(),
          durationMs: Date.now() - getStartedAtFromId(requestId),
          errorMessage: `${payload.message} (${payload.code})`,
        })
        throw new ApiError(response.status, payload)
      }

      apiDebugStore.update(requestId, {
        status: 'success',
        statusCode: response.status,
        finishedAt: Date.now(),
        durationMs: Date.now() - getStartedAtFromId(requestId),
      })

      if (response.status === 204) {
        return undefined as T
      }

      return (await response.json()) as T
    } catch (error) {
      if (!(error instanceof ApiError)) {
        apiDebugStore.update(requestId, {
          status: 'error',
          finishedAt: Date.now(),
          durationMs: Date.now() - getStartedAtFromId(requestId),
          errorMessage: error instanceof Error ? error.message : 'Unknown error',
        })
      }

      throw error
    }
  },

  async download(path: string, options: RequestOptions = {}) {
    const headers = resolveHeaders(options.body, options.headers)
    const requestId = createDebugId()
    const method = options.method ?? 'GET'
    const requestUrl = joinUrl(path)

    apiDebugStore.add({
      id: requestId,
      method,
      url: requestUrl,
      visibility: options.auth ? 'private' : 'public',
      status: 'pending',
      startedAt: Date.now(),
    })

    if (options.auth) {
      const accessToken = tokenStorage.getAccessToken()
      if (accessToken) {
        headers.set('Authorization', `Bearer ${accessToken}`)
      }
    }

    try {
      const response = await fetch(requestUrl, {
        method,
        headers,
        body: toBody(options.body),
        signal: options.signal,
      })

      if (!response.ok) {
        const payload = await parseErrorPayload(response)
        apiDebugStore.update(requestId, {
          status: 'error',
          statusCode: response.status,
          finishedAt: Date.now(),
          durationMs: Date.now() - getStartedAtFromId(requestId),
          errorMessage: `${payload.message} (${payload.code})`,
        })
        throw new ApiError(response.status, payload)
      }

      apiDebugStore.update(requestId, {
        status: 'success',
        statusCode: response.status,
        finishedAt: Date.now(),
        durationMs: Date.now() - getStartedAtFromId(requestId),
      })

      return response.blob()
    } catch (error) {
      if (!(error instanceof ApiError)) {
        apiDebugStore.update(requestId, {
          status: 'error',
          finishedAt: Date.now(),
          durationMs: Date.now() - getStartedAtFromId(requestId),
          errorMessage: error instanceof Error ? error.message : 'Unknown error',
        })
      }

      throw error
    }
  },
}

export const publicApi = {
  request<T>(path: string, options: Omit<RequestOptions, 'auth'> = {}) {
    return apiClient.request<T>(path, { ...options, auth: false })
  },
  download(path: string, options: Omit<RequestOptions, 'auth'> = {}) {
    return apiClient.download(path, { ...options, auth: false })
  },
}

export const privateApi = {
  request<T>(path: string, options: Omit<RequestOptions, 'auth'> = {}) {
    return apiClient.request<T>(path, { ...options, auth: true })
  },
  download(path: string, options: Omit<RequestOptions, 'auth'> = {}) {
    return apiClient.download(path, { ...options, auth: true })
  },
}
