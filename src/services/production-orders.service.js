import api from './api'

export const productionOrdersService = {
  /**
   * Production orders table, paginated: GET /production-orders.
   * TODO: confirm the query param names with the backend.
   * @param {{ page: number, limit: number }} params - plus the page's filters, if any
   * @returns {Promise<{ title, header, table, pagination }>} see src/utils/reports.js for the format
   */
  async getProductionOrders(params) {
    const { data } = await api.get('/production-orders', { params })
    return data
  },
}
