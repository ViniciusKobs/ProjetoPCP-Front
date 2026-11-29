// Fields of the production order's "Detalhes" modal (format: see DetailsDialog).
// Keys are GET /production-order/{id} keys.

export const PRODUCTION_ORDER_DETAILS_FIELDS = [
  { key: 'numero', label: 'Número' },
  { key: 'status', label: 'Status', type: 'enum' },
  { key: 'pedido_numero', label: 'Pedido' },
  { key: 'produto_codigo', label: 'Produto' },
  { key: 'sequencia_programacao', label: 'Sequência', type: 'number' },
  { key: 'prioridade', label: 'Prioridade', type: 'enum' },
  { key: 'quantidade_planejada', label: 'Quantidade planejada', type: 'number' },
  { key: 'quantidade_produzida', label: 'Quantidade produzida', type: 'number' },
  { key: 'data_emissao', label: 'Emissão', type: 'date' },
  { key: 'data_conclusao', label: 'Conclusão', type: 'date' },
  { key: 'data_inicio_prevista', label: 'Início previsto', type: 'date' },
  { key: 'data_fim_prevista', label: 'Fim previsto', type: 'date' },
  { key: 'observacao', label: 'Observação', cols: 12 },
]
