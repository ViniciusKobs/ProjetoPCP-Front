// Helpers for the report response format shared by charts and (later) tables:
//
// {
//   title: string,
//   header: { [colKey]: { label: string, type: string, hidden: boolean, color?: string } },
//   chart:  { [colKey]: number },
// }
//
// Column order is the key order of `header`.

import { formatCurrency, formatNumber } from './formatters'

/** Used when a header column comes without `color`. */
const FALLBACK_COLORS = ['#3B82F6', '#EF4444', '#10B981', '#F59E0B', '#8B5CF6', '#64748B']

const percentFormatter = new Intl.NumberFormat('pt-BR', {
  style: 'percent',
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
})

/**
 * Format a value according to its header `type`.
 * @param {*} value
 * @param {string} type - 'ratio' | 'currency' | 'number' | anything else (shown as-is)
 */
export function formatReportValue(value, type) {
  if (value === null || value === undefined) return '—'
  switch (type) {
    case 'ratio':
      return percentFormatter.format(value)
    case 'currency':
      return formatCurrency(value)
    case 'number':
      return formatNumber(value)
    default:
      return String(value)
  }
}

/**
 * Turn a report response into chart slices, in header order, skipping hidden
 * columns and columns with no value in `chart`.
 * @returns {{ key, label, value, type, color, formatted }[]}
 */
export function toChartSlices(report) {
  const header = report?.header ?? {}
  const chart = report?.chart ?? {}

  const columns = Object.entries(header).filter(
    ([key, column]) => !column.hidden && typeof chart[key] === 'number',
  )

  // Columns without a color get the next fallback not already used by another column.
  const used = new Set(columns.map(([, column]) => column.color?.toUpperCase()).filter(Boolean))
  const fallbacks = FALLBACK_COLORS.filter((color) => !used.has(color))
  let nextFallback = 0

  return columns.map(([key, column]) => ({
    key,
    label: column.label,
    value: chart[key],
    type: column.type,
    color: column.color ?? fallbacks[nextFallback++ % fallbacks.length] ?? FALLBACK_COLORS[0],
    formatted: formatReportValue(chart[key], column.type),
  }))
}
