import api from './api'
import { useToastStore } from '../stores/toast.store'

export const ordersService = {
  /**
   * Orders: GET /order/all. The backend doesn't paginate or filter yet, so it
   * ignores `params` and returns every order.
   * @param {{ page: number, limit: number }} params - plus the page's filters, if any
   * @returns {Promise<object>} backend table response; convert it with fromApiTable (src/utils/reports.js)
   */
  async getOrders(params) {
    const { data } = await api.get('/order/all', { params, silent: true })
    return data
  },

  /**
   * One order: GET /order/{id}.
   * @param {string} id - order uuid
   * @returns {Promise<object>} the order's columns, same keys as the orders table
   *   (numero, cliente_id, produto_codigo, quantidade, data_pedido, data_entrega, prioridade, status, ...)
   */
  async getOrder(id) {
    const { data } = await api.get(`/order/${id}`, { silent: true })
    return data.data
  },

  /**
   * Change an order's priority: PUT /order/{id}/priority.
   * @param {string} id - order uuid
   * @param {number} priority - see ORDER_PRIORITY
   */
  async updatePriority(id, priority) {
    const { data } = await api.put(`/order/${id}/priority`, { priority })
    return data
  },

  /**
   * Create an order and its production order: POST /order/. `status` is set by the backend,
   * and so are both numbers when `code` / `production_order_code` are left out.
   * @param {{
   *   code?: string, production_order_code?: string, customer: string, product: string,
   *   quantity: number, priority: number, order_date: string, delivery_date: string,
   *   observation?: string | null
   * }} order - customer: client id (GET /client/all, see clientsService); product: product code; priority: see ORDER_PRIORITY;
   *   dates as YYYY-MM-DD
   */
  async createOrder(order) {
    // The backend also checks this, but only answers a generic "Erro na validacao".
    if (order.delivery_date < order.order_date) {
      useToastStore().error('A data de entrega não pode ser anterior à data do pedido.')
      throw new Error('delivery_date before order_date')
    }
    const { data } = await api.post('/order/', order)
    return data
  },
}
