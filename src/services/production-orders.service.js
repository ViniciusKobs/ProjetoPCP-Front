import api from './api'

export const productionOrdersService = {
  /**
   * Production orders: GET /production-order/all, filtered by the params in
   * production-orders.filters.js and ordered by `order_by` (default: the queue,
   * sequencia_programacao). The backend doesn't paginate, so `page`/`limit` are ignored.
   * @param {{ page: number, limit: number }} params - plus the page's filters, if any
   * @returns {Promise<object>} backend table response; convert it with fromApiTable (src/utils/reports.js)
   */
  async getProductionOrders(params) {
    const { data } = await api.get('/production-order/all', { params, silent: true })
    return data
  },

  /**
   * One production order: GET /production-order/{id}.
   * @param {string} id - production order uuid
   * @returns {Promise<object>} the order's columns, same keys as the production orders table
   */
  async getProductionOrder(id) {
    const { data } = await api.get(`/production-order/${id}`, { silent: true })
    return data.data
  },

  /**
   * Create a production order: POST /production-order/. The backend generates
   * its number when `code` is left out, puts it at the end of the queue as
   * 'liberada' and calculates its planned dates. Not linked to any order (pedido).
   * @param {{ code?: string, product: string, quantity: number, priority: number, observation?: string | null }} order
   *   product: product code; quantity: at least the product's minimum batch; priority: see ORDER_PRIORITY
   */
  async createProductionOrder(order) {
    const { data } = await api.post('/production-order/', order)
    return data
  },

  /**
   * Change a production order's priority: PUT /production-order/{id}/priority.
   * @param {string} id - production order uuid
   * @param {number} priority - see ORDER_PRIORITY (same values as orders)
   */
  async updatePriority(id, priority) {
    const { data } = await api.put(`/production-order/${id}/priority`, { priority })
    return data
  },

  /**
   * Move a production order in the queue: PUT /production-order/{id}/sequence-number.
   * Only for 'liberada' orders in the queue. If another order is at that
   * position they swap places; if the position is empty, the order goes to the
   * end of the queue. The planned dates of the affected orders are recalculated.
   * @param {string} id - production order uuid
   * @param {number} sequenceNumber - new position (0 = first)
   */
  async updateSequenceNumber(id, sequenceNumber) {
    const { data } = await api.put(`/production-order/${id}/sequence-number`, {
      sequence_number: sequenceNumber,
    })
    return data
  },

  /**
   * Start production: PUT /production-order/{id}/start. Only for 'liberada'
   * orders; reserves the materials of the product's structure for the planned
   * quantity (fails if there isn't enough stock) and becomes 'em_producao'.
   * @param {string} id - production order uuid
   */
  async start(id) {
    const { data } = await api.put(`/production-order/${id}/start`)
    return data
  },

  /**
   * Record one produced batch: PUT /production-order/{id}/produce. Only for
   * 'em_producao' orders; a batch is the product's minimum batch (or what's
   * left), consuming its reserved materials. Once the planned quantity is
   * reached the order becomes 'concluida' and leaves the queue.
   * @param {string} id - production order uuid
   */
  async produce(id) {
    const { data } = await api.put(`/production-order/${id}/produce`)
    return data
  },

  /**
   * Cancel: PUT /production-order/{id}/cancel. Not for 'concluida' orders; the
   * order leaves the queue and the planned dates after it are recalculated.
   * The backend doesn't release materials already reserved by `start`.
   * @param {string} id - production order uuid
   */
  async cancel(id) {
    const { data } = await api.put(`/production-order/${id}/cancel`)
    return data
  },
}
