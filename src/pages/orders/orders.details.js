// Fields of the order's "Detalhes" modal (format: see DetailsDialog).
// Keys are GET /order/{id} keys, plus `cliente` (the client's name), which
// OrdersPage adds from GET /client/{id}.

export const ORDER_DETAILS_FIELDS = [
  { key: 'numero', label: 'Número' },
  { key: 'status', label: 'Status', type: 'enum' },
  { key: 'cliente', label: 'Cliente', cols: 12 },
  { key: 'produto_codigo', label: 'Produto' },
  { key: 'quantidade', label: 'Quantidade', type: 'number' },
  { key: 'data_pedido', label: 'Data do pedido', type: 'date' },
  { key: 'data_entrega', label: 'Data de entrega', type: 'date' },
  { key: 'prioridade', label: 'Prioridade', type: 'enum' },
]
