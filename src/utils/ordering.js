// Table ordering (ReportTableCard `v-model:order-by`, useReportTable).
//
// One column at a time, sent as a single query param:
//   ?order_by=<colKey>    ascending
//   ?order_by=-<colKey>   descending
//   (no param)            backend's default order
// <colKey> is the column's key in the table response (e.g. order_by=-data_entrega).

/** Query param name the ordering is sent as. */
export const ORDER_BY_PARAM = 'order_by'

/**
 * Split an order_by value into column and direction.
 * @param {string | null} orderBy
 * @returns {{ key: string, direction: 'asc' | 'desc' } | null}
 */
export function parseOrderBy(orderBy) {
  if (!orderBy) return null
  return orderBy.startsWith('-')
    ? { key: orderBy.slice(1), direction: 'desc' }
    : { key: orderBy, direction: 'asc' }
}

/**
 * Next ordering after clicking a column's header: asc -> desc -> none.
 * Clicking a different column starts it at asc.
 * @param {string | null} orderBy - current value
 * @param {string} key - clicked column key
 * @returns {string | null}
 */
export function nextOrderBy(orderBy, key) {
  const current = parseOrderBy(orderBy)
  if (current?.key !== key) return key
  return current.direction === 'asc' ? `-${key}` : null
}
