// Filter fields for the Pedidos table's "Filtros" modal.
// Each field's `key` is the query parameter sent with GET /order/all, and is
// exactly the name of the column it filters in that route's table response.
// Values are sent as they appear in that column (e.g. status=pendente).
// Format and field types: src/utils/filters.js.
//
// TODO: the backend doesn't filter yet; it ignores these params and returns
// every order. Nothing here needs to change once it does, as long as it uses
// the same names. Multiple-choice values are sent comma-separated
// (?status=pendente,atendido) and the backend splits them.

import { ORDER_PRIORITY_LABELS, ORDER_STATUS } from '../../constants/orders'
import { productsService } from '../../services/products.service'

/** [{ label, value }] for a select, from an enum map like ORDER_STATUS. */
function enumOptions(enumMap) {
  return Object.entries(enumMap).map(([value, { label }]) => ({ label, value }))
}

export const ORDER_FILTERS = [
  {
    key: 'numero',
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
    key: 'data_pedido',
    label: 'Data do pedido',
    type: 'date',
  },
  {
    key: 'data_entrega',
    label: 'Data de entrega',
    type: 'date',
  },
  {
    key: 'prioridade',
    label: 'Prioridade',
    type: 'select',
    multiple: true,
    options: enumOptions(ORDER_PRIORITY_LABELS),
  },
  {
    key: 'status',
    label: 'Status',
    type: 'select',
    multiple: true,
    options: enumOptions(ORDER_STATUS),
  },
]
