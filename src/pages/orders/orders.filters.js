// Filter fields for the Pedidos table's "Filtros" modal.
// Each field's `key` is the query parameter sent with the request.
// Format and field types: src/utils/filters.js. Example:
//   { key: 'status', label: 'Status', type: 'select', multiple: true,
//     options: [{ label: 'Não iniciado', value: 0 }] }
//
// While this list is empty, the "Filtros" button is hidden.

export const ORDER_FILTERS = []
