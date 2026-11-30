import api from './api'
import { decodeJwtPayload } from '../utils/jwt'

/**
 * The backend answers login and signin with only `{ token, info }`; the user
 * data comes from the token's claims ({ sub, email, name, role, exp, iat }).
 */
function sessionFromToken(token) {
  const { name, email, role } = decodeJwtPayload(token)
  return { name, email, role, token }
}

export const authService = {
  /**
   * POST /auth/login.
   * @param {{ email: string, password: string }} credentials
   * @returns {Promise<{ name: string, email: string, role: number, token: string }>}
   */
  async login(credentials) {
    const { data } = await api.post('/auth/login', credentials, { skipAuth: true })
    return sessionFromToken(data.token)
  },

  /**
   * POST /auth/signin: creates the user and returns its token, so the user is
   * logged in right away. Fails if the e-mail is already registered.
   * @param {{ email: string, password: string }} credentials - password: 8+ characters
   * @returns {Promise<{ name: string, email: string, role: number, token: string }>}
   */
  async register(credentials) {
    const { data } = await api.post('/auth/signin', credentials, { skipAuth: true })
    return sessionFromToken(data.token)
  },

  forgotPassword: (email) => api.post('/auth/forgot-password', { email }, { skipAuth: true }),
  resetPassword: (data) => api.post('/auth/reset-password', data, { skipAuth: true }),
}
