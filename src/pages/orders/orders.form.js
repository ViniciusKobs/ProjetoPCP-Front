// Fields of the "Novo pedido" modal (format: src/utils/fields.js).
// Each `key` is the key sent in the POST /order body.

import { ORDER_PRIORITY, ORDER_PRIORITY_OPTIONS } from '../../constants/orders'
import { productsService } from '../../services/products.service'

export const ORDER_FORM_FIELDS = [
  {
    key: 'cliente',
    label: 'Cliente',
    type: 'text',
    required: true,
  },
  {
    key: 'produto',
    label: 'Produto',
    type: 'select',
    required: true,
    placeholder: 'Buscar produto...',
    // Searched on the server, since the product list can be long.
    fetchOptions: async (search) => {
      // TODO: check the response format after integrating with the backend
      // (assumed: [{ id, produto }]).
      const products = await productsService.search({ search, limit: 20 })
      return products.map((product) => ({ label: product.produto, value: product.id }))
    },
  },
  {
    key: 'quantidade',
    label: 'Quantidade',
    type: 'number',
    required: true,
    integer: true,
    min: 1,
    cols: 6,
  },
  {
    key: 'data_entrega',
    label: 'Data de entrega',
    type: 'date',
    required: true,
    cols: 6,
  },
  {
    key: 'prioridade',
    label: 'Prioridade',
    type: 'select',
    required: true,
    options: ORDER_PRIORITY_OPTIONS,
    default: ORDER_PRIORITY.NORMAL,
  },
]
