import api from './api'

export const materialsService = {
  /**
   * Materials: GET /material/all, filtered by the params in materials.filters.js
   * and ordered by `order_by`. The backend doesn't paginate, so `page`/`limit`
   * are ignored. Stock isn't part of this table (see GET /material/{id}/stock).
   * @param {{ page: number, limit: number }} params - plus the page's filters, if any
   * @returns {Promise<object>} backend table response; convert it with fromApiTable (src/utils/reports.js)
   */
  async getMaterials(params) {
    const { data } = await api.get('/material/all', { params, silent: true })
    return data
  },

  /**
   * One material: GET /material/{id}.
   * @param {string} id - material uuid
   * @returns {Promise<object>} the material's columns, same keys as the materials table
   *   (codigo, descricao, tipo, unidade_medida, prazo_reposicao_dias, ...)
   */
  async getMaterial(id) {
    const { data } = await api.get(`/material/${id}`, { silent: true })
    return data.data
  },

  /**
   * A material's stock: GET /material/{id}/stock. `quantidade_disponivel`
   * already includes `quantidade_reservada` (reserved by started production
   * orders), so the free amount is disponível − reservada.
   * @param {string} id - material uuid
   * @returns {Promise<{ quantidade_disponivel: number, quantidade_reservada: number,
   *   estoque_minimo: number, data_atualizacao: string, material_codigo: string }>}
   */
  async getStock(id) {
    const { data } = await api.get(`/material/${id}/stock`, { silent: true })
    return data.data
  },

  /**
   * Stock entry: PUT /material/{id}/stock/add/{amount} — adds `amount` to the
   * material's available stock. The backend takes a whole number only and
   * doesn't refuse negative ones (they'd lower the stock), so the form only
   * allows integers >= 1. It doesn't update `data_atualizacao`.
   * @param {string} id - material uuid
   * @param {number} amount - integer >= 1
   */
  async addStock(id, amount) {
    const { data } = await api.put(`/material/${id}/stock/add/${amount}`)
    return data
  },
}
