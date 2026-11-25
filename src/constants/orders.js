/** Order status enum (`status` column of order tables): label + theme color. */
export const ORDER_STATUS = {
  0: { label: 'Não iniciado', color: 'error' },
  1: { label: 'Em andamento', color: 'warning' },
  2: { label: 'Concluído', color: 'success' },
}

/** Order priority enum (`prioridade`). */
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
