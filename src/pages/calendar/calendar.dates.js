// Date types shown on the Calendário page, and how the orders and production
// orders (GET /order/all, GET /production-order/all, as plain rows) become the
// calendar's `days` (format: ReportCalendarCard).

/**
 * Each type: where its date comes from (`source` + `field` column), its color
 * on the calendar and how a count of it reads ("1 entrega", "2 entregas").
 * The order is also the priority of the day card's color: a day with a
 * delivery is tinted as a delivery, even if an OP also starts that day.
 */
export const DATE_TYPES = [
  {
    key: 'entrega',
    label: 'Entrega de pedido',
    source: 'order',
    field: 'data_entrega',
    color: 'error',
    count: ['entrega', 'entregas'],
  },
  {
    key: 'inicio',
    label: 'Início previsto de OP',
    source: 'production',
    field: 'data_inicio_prevista',
    color: 'info',
    count: ['início', 'inícios'],
  },
  {
    key: 'fim',
    label: 'Fim previsto de OP',
    source: 'production',
    field: 'data_fim_prevista',
    color: 'warning',
    count: ['fim', 'fins'],
  },
  {
    key: 'conclusao',
    label: 'Conclusão de OP',
    source: 'production',
    field: 'data_conclusao',
    color: 'success',
    count: ['conclusão', 'conclusões'],
  },
]

export const DATE_TYPE_BY_KEY = Object.fromEntries(DATE_TYPES.map((type) => [type.key, type]))

/** Cancelled records have no dates worth showing. */
const CANCELLED_STATUS = { order: 'cancelado', production: 'cancelada' }

/** "1 entrega" / "3 entregas" */
export function countLabel(type, count) {
  return `${count} ${type.count[count === 1 ? 0 : 1]}`
}

/**
 * Builds the calendar's `days` from the records, with only the `selected` date
 * types. Each day: { color, events, counts }, where `events` are
 * { type, source, record } in DATE_TYPES order and `counts` is
 * [{ type, count }] for the types present that day.
 *
 * @param {{ order: object[], production: object[] }} records - plain rows of each list
 * @param {string[]} selected - DATE_TYPES keys
 */
export function buildCalendarDays(records, selected) {
  const days = {}
  for (const type of DATE_TYPES) {
    if (!selected.includes(type.key)) continue
    for (const record of records[type.source] ?? []) {
      if (record.status === CANCELLED_STATUS[type.source]) continue
      // Dates may come as full ISO datetimes; only the day matters.
      const date = record[type.field] && String(record[type.field]).slice(0, 10)
      if (!date) continue
      days[date] ??= { color: type.color, events: [] }
      days[date].events.push({ type, source: type.source, record })
    }
  }

  for (const day of Object.values(days)) {
    day.counts = DATE_TYPES.map((type) => ({
      type,
      count: day.events.filter((event) => event.type.key === type.key).length,
    })).filter(({ count }) => count)
  }
  return days
}
