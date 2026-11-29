import api from './api'
import { apiTableRows } from '../utils/reports'

export const clientsService = {
  /**
   * Clients whose name contains `search`, for select fields (e.g. the order form's
   * "Cliente"). The backend has no search, so this loads GET /client/all and filters here.
   * @param {{ search?: string, limit?: number }} params
   * @returns {Promise<{ id: string, nome: string, email: string | null, telefone: string | null }[]>}
   */
  async search({ search = '', limit = 20 } = {}) {
    const { data } = await api.get('/client/all', { silent: true })
    const term = search.trim().toLowerCase()
    return apiTableRows(data)
      .filter((client) => client.nome.toLowerCase().includes(term))
      .slice(0, limit)
  },

  /**
   * One client: GET /client/{id}.
   * @param {string} id - client uuid
   * @returns {Promise<{ id: string, nome: string, email: string | null, telefone: string | null }>}
   */
  async getClient(id) {
    const { data } = await api.get(`/client/${id}`, { silent: true })
    return data.data
  },
}
