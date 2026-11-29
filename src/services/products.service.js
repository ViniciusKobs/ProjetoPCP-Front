import api from './api'
import { apiTableRows } from '../utils/reports'

export const productsService = {
  /**
   * Products table, paginated: GET /products.
   * TODO: confirm the query param names with the backend.
   * @param {{ page: number, limit: number }} params - plus the page's filters, if any
   * @returns {Promise<{ title, header, table, pagination }>} see src/utils/reports.js for the format
   */
  async getProducts(params) {
    const { data } = await api.get('/products', { params })
    return data
  },

  /**
   * Active products whose code or description contains `search`, for select
   * fields (e.g. the order form's "Produto"). The backend has no search, so
   * this loads GET /product/all and filters here.
   * @param {{ search?: string, limit?: number }} params
   * @returns {Promise<{ codigo: string, descricao: string, lote_minimo: number }[]>}
   */
  async search({ search = '', limit = 20 } = {}) {
    const { data } = await api.get('/product/all', { silent: true })
    const term = search.trim().toLowerCase()
    return apiTableRows(data)
      .filter((product) => product.ativo)
      .filter((product) => `${product.codigo} ${product.descricao}`.toLowerCase().includes(term))
      .slice(0, limit)
  },
}
