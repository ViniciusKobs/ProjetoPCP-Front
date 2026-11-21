import axios, { AxiosError } from 'axios'
import { useAuthStore } from '../stores/auth.store'
import { useToastStore } from '../stores/toast.store'
import { INFO_TYPE } from '../constants'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
})

// Request interceptor — attach the JWT to every request, except those marked
// with `skipAuth: true` in their config (e.g. login).
api.interceptors.request.use((config) => {
  if (!config.skipAuth) {
    const { token } = useAuthStore()
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
  }
  return config
})

// Response interceptor — every API response carries `info`; always hand it to
// the global toast handler, which decides whether to show it (type 0 = none).
api.interceptors.response.use(
  (response) => {
    useToastStore().handleInfo(response.data?.info)
    return response
  },
  (error) => {
    const info = error.response?.data?.info
    useToastStore().handleInfo(
      info ?? {
        message: error.response
          ? 'Ocorreu um erro inesperado. Tente novamente.'
          : 'Não foi possível conectar ao servidor.',
        type: INFO_TYPE.ERROR,
      },
    )

    // Expired/invalid session: clear it and send the user back to login.
    if (error.response?.status === 401 && !error.config?.skipAuth) {
      useAuthStore().logout()
      const redirect = encodeURIComponent(window.location.pathname + window.location.search)
      window.location.href = `/auth/login?redirect=${redirect}`
    }

    return Promise.reject(error)
  },
)

/**
 * Axios adapter that answers with `data` instead of calling the network, so a
 * mocked call still goes through the interceptors (toast, auth) like a real one.
 * A non-2xx `status` rejects like a real HTTP error (error.response.data = data).
 * TODO: delete once the backend is available and no service uses it.
 */
export function mockAdapter(data, status = 200, delayMs = 500) {
  return (config) =>
    new Promise((resolve, reject) => {
      setTimeout(() => {
        const response = { data, status, statusText: '', headers: {}, config, request: {} }
        if (config.validateStatus(status)) {
          resolve(response)
        } else {
          reject(
            new AxiosError(
              `Request failed with status code ${status}`,
              status >= 500 ? AxiosError.ERR_BAD_RESPONSE : AxiosError.ERR_BAD_REQUEST,
              config,
              response.request,
              response,
            ),
          )
        }
      }, delayMs)
    })
}

export default api
