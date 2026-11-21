import api, { mockAdapter } from './api'
import { INFO_TYPE } from '../constants'

export const authService = {
  /**
   * @param {{ email: string, password: string }} credentials
   * @returns {Promise<{ username, name, email, role, token, info: { message, type } }>}
   */
  async login(credentials) {
    // TODO: remove the mock below and restore the real request once the backend login route exists.
    // const { data } = await api.post('/auth/login', credentials, { skipAuth: true })
    // return data
    const validCredentials =
      credentials.email === 'test@test.com' && credentials.password === 'test123'

    const mock = validCredentials
      ? mockAdapter({
          username: 'joao.silva',
          name: 'João Silva',
          email: credentials.email,
          role: 'admin',
          token: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.mock-payload.mock-signature',
          info: {
            message: 'Login realizado com sucesso. Bem-vindo de volta!',
            type: INFO_TYPE.SUCCESS,
          },
        })
      : mockAdapter(
          {
            info: {
              message: 'E-mail ou senha inválidos.',
              type: INFO_TYPE.ERROR,
            },
          },
          401,
        )

    const { data } = await api.post('/auth/login', credentials, { skipAuth: true, adapter: mock })
    return data
  },

  logout: () => api.post('/auth/logout'),
  me: () => api.get('/auth/me'),
  forgotPassword: (email) => api.post('/auth/forgot-password', { email }, { skipAuth: true }),
  resetPassword: (data) => api.post('/auth/reset-password', data, { skipAuth: true }),
}
