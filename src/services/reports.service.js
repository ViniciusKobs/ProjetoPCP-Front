import api from './api'

// Neither route exists on the backend yet, so nothing calls these for now.

export const reportsService = {
  /**
   * Sales/expenses distribution for a date range.
   * @param {{ start_date: string, end_date: string }} params - dates as YYYY-MM-DD (inclusive)
   * @returns {Promise<{ title, header, chart }>} see src/utils/reports.js for the format
   */
  async getSalesChart(params) {
    const { data } = await api.get('/reports/charts/sales', { params })
    return data
  },

  /**
   * Orders table, paginated.
   * TODO: confirm the route and query param names with the backend.
   * @param {{ page: number, limit: number, status?: number }} params - omit `status` for all
   * @returns {Promise<{ title, header, table, pagination }>} see src/utils/reports.js for the format
   */
  async getOrdersTable(params) {
    const { data } = await api.get('/reports/tables/orders', { params })
    return data
  },
}
