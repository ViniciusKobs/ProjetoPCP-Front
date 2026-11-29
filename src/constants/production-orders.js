/** Production order status enum (`status` column), as sent by the backend: label + theme color. */
export const PRODUCTION_ORDER_STATUS = {
  liberada: { label: 'Liberada', color: 'info' },
  em_producao: { label: 'Em produção', color: 'warning' },
  concluida: { label: 'Concluída', color: 'success' },
  cancelada: { label: 'Cancelada', color: 'error' },
}

/**
 * `sequencia_programacao` of orders out of the production queue (concluded or
 * cancelled); in the queue, positions start at 0.
 */
export const OUTSIDE_SEQUENCE = -1

/** Only orders with this status can be moved in the queue (PUT /{id}/sequence-number). */
export const MOVABLE_STATUS = 'liberada'

/** Statuses each row action is shown for (the backend's rules for each route). */
export const ACTION_STATUSES = {
  start: ['liberada'],
  produce: ['em_producao'],
  // The backend only refuses 'concluida', but cancelling a 'cancelada' order fails.
  cancel: ['liberada', 'em_producao'],
}
