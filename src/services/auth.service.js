import api from './api'
import { decodeJwtPayload } from '../utils/jwt'

export const authService = {
  /**
   * POST /auth/login. The backend answers only `{ token, info }`; the user data
   * comes from the token's claims ({ sub, email, name, role, exp, iat }).
   * @param {{ email: string, password: string }} credentials
   * @returns {Promise<{ name: string, email: string, role: number, token: string }>}
   */
  async login(credentials) {
    const { data } = await api.post('/auth/login', credentials, { skipAuth: true })
    const { name, email, role } = decodeJwtPayload(data.token)
    return { name, email, role, token: data.token }
  },

  forgotPassword: (email) => api.post('/auth/forgot-password', { email }, { skipAuth: true }),
  resetPassword: (data) => api.post('/auth/reset-password', data, { skipAuth: true }),
}
