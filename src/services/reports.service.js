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

/** TODO: remove once the backend route exists. Random orders, generated once per page load. */
const MOCK_ORDERS = (() => {
  const pick = (list) => list[Math.floor(Math.random() * list.length)]
  const randInt = (min, max) => min + Math.floor(Math.random() * (max - min + 1))
  const products = ['Cadeira', 'Mesa', 'Armário', 'Estante', 'Cômoda', 'Rack', 'Escrivaninha', 'Banco']
  const materials = ['Tábua de pinus', 'Tábua de carvalho', 'Painel de madeira', 'Compensado', 'MDF']
  const hardware = ['Parafuso', 'Cavilha', 'Dobradiça', 'Puxador', 'Cantoneira', 'Corrediça']
  const clients = ['Ana Oliveira', 'Carlos Santos', 'Mariana Costa', 'João Pereira', 'Fernanda Lima', 'Ricardo Alves']

  return Array.from({ length: 23 }, () => {
    const extras = [...hardware].sort(() => Math.random() - 0.5).slice(0, randInt(1, 3))
    return {
      id: crypto.randomUUID(),
      product: pick(products),
      quantity: randInt(1, 12),
      resources: [`${pick(materials)} x${randInt(2, 8)}`, ...extras.map((item) => `${item} x${randInt(4, 20)}`)],
      client: pick(clients),
      deadline: `2026-${String(randInt(1, 12)).padStart(2, '0')}-${String(randInt(1, 28)).padStart(2, '0')}`,
      status: randInt(0, 2),
    }
  }).sort((a, b) => a.deadline.localeCompare(b.deadline))
})()

function mockOrdersTable({ page = 1, limit = 10, status }) {
  const filtered = status === undefined ? MOCK_ORDERS : MOCK_ORDERS.filter((order) => order.status === status)
  const rows = filtered.slice((page - 1) * limit, page * limit)
  const column = (field) => rows.map((order) => order[field])

  return {
    title: 'Pedidos',
    header: {
      id: { label: 'ID', type: 'uuid', hidden: true },
      product: { label: 'Pedido', type: 'text', hidden: false },
      quantity: { label: 'Qtd.', type: 'number', hidden: false },
      resources: { label: 'Recursos', type: 'list', hidden: false },
      client: { label: 'Cliente', type: 'text', hidden: false },
      deadline: { label: 'Prazo', type: 'date', hidden: false },
      status: { label: 'Status', type: 'enum', hidden: false },
    },
    table: {
      id: column('id'),
      product: column('product'),
      quantity: column('quantity'),
      resources: column('resources'),
      client: column('client'),
      deadline: column('deadline'),
      status: column('status'),
    },
    pagination: { total: filtered.length, page, limit },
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

  /**
   * Orders table, paginated.
   * TODO: confirm the route and query param names with the backend.
   * @param {{ page: number, limit: number, status?: number }} params - omit `status` for all
   * @returns {Promise<{ title, header, table, pagination }>} see src/utils/reports.js for the format
   */
  async getOrdersTable(params) {
    const { data } = await api.get('/reports/tables/orders', {
      params,
      adapter: mockAdapter(mockOrdersTable(params)), // TODO: remove to hit the real API
    })
    return data
  },
}
