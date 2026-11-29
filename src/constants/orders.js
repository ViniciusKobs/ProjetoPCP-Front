/** Order status enum (`status` column of order tables), as sent by the backend: label + theme color. */
export const ORDER_STATUS = {
  pendente: { label: 'Pendente', color: 'grey' },
  em_producao: { label: 'Em produção', color: 'warning' },
  atendido: { label: 'Atendido', color: 'success' },
  cancelado: { label: 'Cancelado', color: 'error' },
}

/**
 * Order priority as sent in requests (`priority` of POST /order/). The backend
 * also accepts 0/1/2 and answers with the names below (`prioridade` column).
 */
export const ORDER_PRIORITY = {
  LOW: 0,
  NORMAL: 1,
  HIGH: 2,
}

export const ORDER_PRIORITY_OPTIONS = [
  { label: 'Baixa', value: ORDER_PRIORITY.LOW },
  { label: 'Normal', value: ORDER_PRIORITY.NORMAL },
  { label: 'Alta', value: ORDER_PRIORITY.HIGH },
]

/** ORDER_PRIORITY value for each priority name the backend answers with (`prioridade` column). */
export const ORDER_PRIORITY_BY_NAME = {
  baixa: ORDER_PRIORITY.LOW,
  normal: ORDER_PRIORITY.NORMAL,
  alta: ORDER_PRIORITY.HIGH,
}

/** Order priority enum (`prioridade` column of order tables), as sent by the backend. */
export const ORDER_PRIORITY_LABELS = {
  baixa: { label: 'Baixa', color: 'grey' },
  normal: { label: 'Normal', color: 'info' },
  alta: { label: 'Alta', color: 'error' },
}
