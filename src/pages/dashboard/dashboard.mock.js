// Static options and enum labels for the dashboard (page-specific, not from the API).

export const MONTHS = [
  'Janeiro',
  'Fevereiro',
  'Março',
  'Abril',
  'Maio',
  'Junho',
  'Julho',
  'Agosto',
  'Setembro',
  'Outubro',
  'Novembro',
  'Dezembro',
]

/** Month dropdown items; `value` is the 0-based month index. */
export const MONTH_OPTIONS = MONTHS.map((title, value) => ({ title, value }))

// TODO: confirm with the backend from which year data is available.
const FIRST_YEAR = 2024

/** Years from FIRST_YEAR up to the current year. */
export const YEAR_OPTIONS = Array.from(
  { length: new Date().getFullYear() - FIRST_YEAR + 1 },
  (_, i) => FIRST_YEAR + i,
)

/** Order status enum (`status` column of the orders table): label + theme color. */
export const ORDER_STATUS = {
  0: { label: 'Não iniciado', color: 'error' },
  1: { label: 'Em andamento', color: 'warning' },
  2: { label: 'Concluído', color: 'success' },
}

/** Status filter value meaning "no filter". (`null` would show as an empty select in Vuetify.) */
export const ALL_STATUSES = 'all'

/** Status filter items. */
export const ORDER_STATUS_FILTERS = [
  { title: 'Todos', value: ALL_STATUSES },
  ...Object.entries(ORDER_STATUS).map(([value, { label, color }]) => ({
    title: label,
    value: Number(value),
    color,
  })),
]

export const ORDERS_PAGE_SIZE = 10
