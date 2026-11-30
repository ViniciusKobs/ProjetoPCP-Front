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
// Any other type (e.g. the backend's Python type names) is shown as 'text'.

import { formatCurrency } from './formatters'
import { formatApiDate } from './dates'

const REPORT_TYPES = new Set([
  'uuid',
  'text',
  'number',
  'currency',
  'ratio',
  'date',
  'list',
  'enum',
])

/** The column's type, or 'text' when the type isn't one of REPORT_TYPES. */
export function reportType(type) {
  return REPORT_TYPES.has(type) ? type : 'text'
}

/** Used when a header column comes without `color`. */
const FALLBACK_COLORS = ['#3B82F6', '#EF4444', '#10B981', '#F59E0B', '#8B5CF6', '#64748B']

const percentFormatter = new Intl.NumberFormat('pt-BR', {
  style: 'percent',
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
})

// Up to 4 decimals: material quantities per unit can be small (e.g. 0,035 kg).
const numberFormatter = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 4 })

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
    .map(([key, column]) => ({ key, ...column, type: reportType(column.type) }))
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

/**
 * Convert a backend table response into a table report.
 *
 * Backend format (`GET /<resource>/all`):
 *   { info, error,
 *     headers: { [colKey]: { label, type, hidden } },
 *     table:   { [colKey]: [value] } }
 *
 * Columns, labels, `hidden` and types are used as the backend sends them;
 * types not in the list at the top of this file are shown as text.
 *
 * Pagination is the backend's job: rows are shown as received, and
 * `pagination` ({ total, page, limit }) is passed on only when the backend
 * sends it. Without it, the table hides its pagination footer.
 *
 * @param {object} response - backend response body
 * @param {{ title: string }} options
 * @returns {{ title, header, table, pagination? }}
 */
export function fromApiTable(response, { title }) {
  const apiTable = response?.table ?? {}
  const header = {}
  const table = {}
  for (const [key, column] of Object.entries(response?.headers ?? {})) {
    header[key] = { hidden: false, ...column }
    table[key] = apiTable[key] ?? []
  }
  return { title, header, table, ...(response?.pagination && { pagination: response.pagination }) }
}

/**
 * Turn a backend table response into plain row objects: [{ [colKey]: value }],
 * e.g. to build select options from GET /product/all.
 * @param {object} response - backend response body (see fromApiTable)
 */
export function apiTableRows(response) {
  const apiTable = response?.table ?? {}
  const length = Math.max(0, ...Object.values(apiTable).map((values) => values?.length ?? 0))
  return Array.from({ length }, (_, index) =>
    Object.fromEntries(
      Object.entries(apiTable).map(([key, values]) => [key, values?.[index] ?? null]),
    ),
  )
}

/** Key of the first 'uuid' column, to identify rows. */
export function rowIdKey(report) {
  return Object.entries(report?.header ?? {}).find(([, column]) => column.type === 'uuid')?.[0]
}
