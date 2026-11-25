import api from './api'

export const ordersService = {
  /**
   * Orders table for the Pedidos page, paginated: GET /orders.
   * TODO: confirm the query param names with the backend.
   * @param {{ page: number, limit: number, status?: number[], client?: string, product?: string, deadline_until?: string }} params
   *   filters are optional; omit one to not filter by it (deadline_until as YYYY-MM-DD, inclusive)
   * @returns {Promise<{ title, header, table, pagination }>} see src/utils/reports.js for the format
   */
  async getOrders(params) {
    const { data } = await api.get('/orders', { params })
    return data
  },

  /**
   * Create an order: POST /order. `numero`, `data_pedido` and `status` are set by the backend.
   * @param {{ cliente: string, produto: string, quantidade: number, data_entrega: string, prioridade: number }} order
   *   data_entrega as YYYY-MM-DD; prioridade: see ORDER_PRIORITY
   */
  async createOrder(order) {
    const { data } = await api.post('/order', order)
    return data
  },
}
