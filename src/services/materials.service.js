import api from './api'

export const materialsService = {
  /**
   * Materials and stock table, paginated: GET /materials.
   * TODO: confirm the query param names with the backend.
   * @param {{ page: number, limit: number }} params - plus the page's filters, if any
   * @returns {Promise<{ title, header, table, pagination }>} see src/utils/reports.js for the format
   */
  async getMaterials(params) {
    const { data } = await api.get('/materials', { params })
    return data
  },
}
