import api, { mockAdapter } from './api'
import { INFO_TYPE } from '../constants'

/**
 * TODO: remove once the backend route exists.
 * Builds a fake report whose ratio depends on the requested dates, so changing
 * the filters visibly changes the chart.
 */
function mockSalesChart({ start_date, end_date }) {
  const seed = [...`${start_date}${end_date}`].reduce((sum, char) => sum * 31 + char.charCodeAt(0), 7)
  const expenses = Math.round((0.1 + (Math.abs(seed) % 800) / 1000) * 1000) / 1000 // 0.100–0.899
  const sales = Math.round((1 - expenses) * 1000) / 1000

  return {
    title: 'Participação no período',
    header: {
      expenses: { label: 'Gastos', type: 'ratio', hidden: false, color: '#EF4444' },
      sales: { label: 'Vendas', type: 'ratio', hidden: false, color: '#3B82F6' },
    },
    chart: { expenses, sales },
    info: { message: '', type: INFO_TYPE.NONE },
  }
}

export const reportsService = {
  /**
   * Sales/expenses distribution for a date range.
   * @param {{ start_date: string, end_date: string }} params - dates as YYYY-MM-DD (inclusive)
   * @returns {Promise<{ title, header, chart }>} see src/utils/reports.js for the format
   */
  async getSalesChart(params) {
    const { data } = await api.get('/reports/charts/sales', {
      params,
      adapter: mockAdapter(mockSalesChart(params)), // TODO: remove to hit the real API
    })
    return data
  },
}
