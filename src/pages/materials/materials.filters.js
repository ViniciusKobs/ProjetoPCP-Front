// Filter fields for the Materiais e Estoque table's "Filtros" modal.
// Each field's `key` is the query parameter sent with GET /material/all, and is
// exactly the name of the column it filters in that route's table response.
// Format and field types: src/utils/filters.js.
//
// Código and Descrição match the typed text anywhere, ignoring case.
// Multiple types are sent comma-separated (?tipo=materia_prima,componente).

import { MATERIAL_TYPE } from '../../constants/materials'
import { enumOptions } from '../../utils/filters'

export const MATERIAL_FILTERS = [
  {
    key: 'codigo',
    label: 'Código',
    type: 'text',
    placeholder: 'M001',
  },
  {
    key: 'descricao',
    label: 'Descrição',
    type: 'text',
  },
  {
    key: 'tipo',
    label: 'Tipo',
    type: 'select',
    multiple: true,
    options: enumOptions(MATERIAL_TYPE),
  },
]
