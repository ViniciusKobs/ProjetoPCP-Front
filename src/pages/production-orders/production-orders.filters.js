// Filter fields for the Ordens de Produção table's "Filtros" modal.
// Each field's `key` is the query parameter sent with GET /production-order/all,
// and is exactly the name of the column it filters in that route's table response.
// Values are sent as they appear in that column (e.g. status=liberada).
// Format and field types: src/utils/filters.js.
//
// Número and Pedido match the typed text anywhere, ignoring case; the dates
// match the exact day. Multiple-choice values are sent comma-separated
// (?status=liberada,em_producao).

import { ORDER_PRIORITY_LABELS } from '../../constants/orders'
import { PRODUCTION_ORDER_STATUS } from '../../constants/production-orders'
import { productsService } from '../../services/products.service'
import { enumOptions } from '../../utils/filters'

export const PRODUCTION_ORDER_FILTERS = [
  {
    key: 'numero',
    label: 'Número da ordem',
    type: 'text',
    placeholder: 'OP-0001',
  },
  {
    key: 'pedido_numero',
    label: 'Número do pedido',
    type: 'text',
    placeholder: 'PED-0001',
  },
  {
    key: 'produto_codigo',
    label: 'Produto',
    type: 'select',
    placeholder: 'Buscar produto...',
    fetchOptions: async (search) => {
      const products = await productsService.search({ search, limit: 20 })
      return products.map((product) => ({
        label: `${product.codigo} — ${product.descricao}`,
        value: product.codigo,
      }))
    },
  },
  {
    key: 'data_inicio_prevista',
    label: 'Início previsto',
    type: 'date',
  },
  {
    key: 'data_fim_prevista',
    label: 'Fim previsto',
    type: 'date',
  },
  {
    key: 'prioridade',
    label: 'Prioridade',
    type: 'select',
    multiple: true,
    // Same priority names as orders.
    options: enumOptions(ORDER_PRIORITY_LABELS),
  },
  {
    key: 'status',
    label: 'Status',
    type: 'select',
    multiple: true,
    options: enumOptions(PRODUCTION_ORDER_STATUS),
  },
]
