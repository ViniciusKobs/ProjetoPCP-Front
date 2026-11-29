// Fields of the product's "Detalhes" modal (format: see DetailsDialog).
// Keys are GET /product/{id} keys.

export const PRODUCT_DETAILS_FIELDS = [
  { key: 'codigo', label: 'Código' },
  { key: 'ativo', label: 'Status', type: 'enum' },
  { key: 'descricao', label: 'Descrição', cols: 12 },
  { key: 'unidade_medida', label: 'Unidade' },
  { key: 'lote_minimo', label: 'Lote mínimo', type: 'number' },
  { key: 'created_at', label: 'Criado em', type: 'date' },
  { key: 'updated_at', label: 'Atualizado em', type: 'date' },
]
