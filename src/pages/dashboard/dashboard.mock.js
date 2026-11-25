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
