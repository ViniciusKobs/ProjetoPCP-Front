import api from './api'
import { apiTableRows } from '../utils/reports'

export const productsService = {
  /**
   * Products: GET /product/all, filtered by `codigo` / `descricao` (see
   * products.filters.js). The backend doesn't paginate, so `page`/`limit` are ignored.
   * @param {{ page: number, limit: number }} params - plus the page's filters, if any
   * @returns {Promise<object>} backend table response; convert it with fromApiTable (src/utils/reports.js)
   */
  async getProducts(params) {
    const { data } = await api.get('/product/all', { params, silent: true })
    return data
  },

  /**
   * One product: GET /product/{id}.
   * @param {string} id - product uuid
   * @returns {Promise<object>} the product's columns, same keys as the products table
   *   (codigo, descricao, unidade_medida, lote_minimo, ativo, created_at, updated_at, id)
   */
  async getProduct(id) {
    const { data } = await api.get(`/product/${id}`, { silent: true })
    return data.data
  },

  /**
   * A product's structure: GET /product/{id}/structure — one row per component
   * (material_codigo, material_descricao, unidade_medida, quantidade, perda_percentual).
   * Empty table when the product has no structure.
   * @param {string} id - product uuid
   * @returns {Promise<object>} backend table response; convert it with fromApiTable (src/utils/reports.js)
   */
  async getStructure(id) {
    const { data } = await api.get(`/product/${id}/structure`, { silent: true })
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
