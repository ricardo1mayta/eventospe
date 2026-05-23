import { privateApi, publicApi, tokenStorage } from './apiClient'
import type {
  AuthResponseDto,
  AuthUserDto,
  LoginRequest,
  RefreshTokenRequest,
  RegisterRequest,
  RegisterResponse,
  SendCodeRequest,
  SendCodeResponse,
  VerifyCodeRequest,
} from '../types/api'

const persistSession = (response: AuthResponseDto) => {
  tokenStorage.setSession(response)
  return response
}

export const authService = {
  async login(payload: LoginRequest) {
    const response = await publicApi.request<AuthResponseDto>('/auth/login', {
      method: 'POST',
      body: payload,
    })

    return persistSession(response)
  },

  async register(payload: RegisterRequest) {
    return publicApi.request<RegisterResponse>('/auth/register', {
      method: 'POST',
      body: payload,
    })
  },

  async sendCode(payload: SendCodeRequest) {
    return publicApi.request<SendCodeResponse>('/auth/email/send-code', {
      method: 'POST',
      body: payload,
    })
  },

  async verifyCode(payload: VerifyCodeRequest) {
    const response = await publicApi.request<AuthResponseDto>('/auth/email/verify-code', {
      method: 'POST',
      body: payload,
    })

    return persistSession(response)
  },

  async refresh(payload?: RefreshTokenRequest) {
    const refreshToken = payload?.refreshToken ?? tokenStorage.getRefreshToken()
    if (!refreshToken) {
      throw new Error('Missing refresh token')
    }

    const response = await publicApi.request<AuthResponseDto>('/auth/refresh', {
      method: 'POST',
      body: { refreshToken },
    })

    return persistSession(response)
  },

  async getCurrentUser() {
    return privateApi.request<AuthUserDto>('/auth/me')
  },

  logout() {
    tokenStorage.clear()
  },
}
