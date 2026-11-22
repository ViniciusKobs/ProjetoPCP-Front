// Helpers for the report response format shared by charts and tables.
//
// Common:
//   title:  string
//   header: { [colKey]: { label: string, type: string, hidden: boolean, color?: string } }
// Chart:
//   chart:  { [colKey]: number }
// Table:
//   table:      { [colKey]: any[] }            (one array per column, same length)
//   pagination: { total: number, page: number, limit: number }
//
// Column order is the key order of `header`.
//
// Types: 'uuid' | 'text' | 'number' | 'currency' | 'ratio' | 'date' | 'list' | 'enum'.
// 'enum' values are numbers whose label/color are defined by each page.

import { formatCurrency } from './formatters'
import { formatApiDate } from './dates'

/** Used when a header column comes without `color`. */
const FALLBACK_COLORS = ['#3B82F6', '#EF4444', '#10B981', '#F59E0B', '#8B5CF6', '#64748B']

const percentFormatter = new Intl.NumberFormat('pt-BR', {
  style: 'percent',
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
})

const numberFormatter = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 2 })

/**
 * Format a value according to its header `type`, as plain text.
 * ('list' and 'enum' are rendered by components, not here.)
 * @param {*} value
 * @param {string} type
 */
export function formatReportValue(value, type) {
  if (value === null || value === undefined || value === '') return '—'
  switch (type) {
    case 'ratio':
      return percentFormatter.format(value)
    case 'currency':
      return formatCurrency(value)
    case 'number':
      return numberFormatter.format(value)
    case 'date':
      // Accepts YYYY-MM-DD or a full ISO datetime; only the date part is shown.
      return formatApiDate(String(value).slice(0, 10))
    case 'list':
      return Array.isArray(value) ? value.join(', ') : String(value)
    default:
      return String(value)
  }
}

/** Visible columns in header order: [{ key, label, type, color }]. */
export function visibleColumns(report) {
  return Object.entries(report?.header ?? {})
    .filter(([, column]) => !column.hidden)
    .map(([key, column]) => ({ key, ...column }))
}

/**
 * Turn a chart report into slices, in header order, skipping hidden columns
 * and columns with no value in `chart`.
 * @returns {{ key, label, value, type, color, formatted }[]}
 */
export function toChartSlices(report) {
  const chart = report?.chart ?? {}
  const columns = visibleColumns(report).filter((column) => typeof chart[column.key] === 'number')

  // Columns without a color get the next fallback not already used by another column.
  const used = new Set(columns.map((column) => column.color?.toUpperCase()).filter(Boolean))
  const fallbacks = FALLBACK_COLORS.filter((color) => !used.has(color))
  let nextFallback = 0

  return columns.map((column) => ({
    key: column.key,
    label: column.label,
    value: chart[column.key],
    type: column.type,
    color: column.color ?? fallbacks[nextFallback++ % fallbacks.length] ?? FALLBACK_COLORS[0],
    formatted: formatReportValue(chart[column.key], column.type),
  }))
}

/**
 * Turn a table report's column arrays into row objects: [{ [colKey]: value }].
 * Hidden columns are kept in the rows (e.g. the uuid, used as row key).
 */
export function toTableRows(report) {
  const table = report?.table ?? {}
  const length = Math.max(0, ...Object.values(table).map((values) => values?.length ?? 0))
  return Array.from({ length }, (_, index) =>
    Object.fromEntries(Object.entries(table).map(([key, values]) => [key, values?.[index]])),
  )
}

/** Key of the first 'uuid' column, to identify rows. */
export function rowIdKey(report) {
  return Object.entries(report?.header ?? {}).find(([, column]) => column.type === 'uuid')?.[0]
}
