// Filter fields for the Produtos table's "Filtros" modal.
// Each field's `key` is the query parameter sent with GET /product/all, and is
// exactly the name of the column it filters in that route's table response.
// Format and field types: src/utils/filters.js.
//
// Both match products whose value contains the typed text, ignoring case.

export const PRODUCT_FILTERS = [
  {
    key: 'codigo',
    label: 'Código',
    type: 'text',
    placeholder: 'P001',
  },
  {
    key: 'descricao',
    label: 'Descrição',
    type: 'text',
  },
]
