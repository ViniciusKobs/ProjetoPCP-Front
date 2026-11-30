// Date helpers that build YYYY-MM-DD strings from local calendar values.
// They avoid `Date#toISOString`, which converts to UTC and can shift the day
// (e.g. midnight of 01/01 in Brazil is still 31/12 in some cases).

const pad = (n) => String(n).padStart(2, '0')

/** @param {number} year @param {number} month - 0-based (0 = January) */
function toApiDate(year, month, day) {
  return `${year}-${pad(month + 1)}-${pad(day)}`
}

/** Today as YYYY-MM-DD, in local time. */
export function todayApiDate() {
  const now = new Date()
  return toApiDate(now.getFullYear(), now.getMonth(), now.getDate())
}

/**
 * Format a YYYY-MM-DD string as DD/MM/YYYY without going through `Date`.
 * @param {string} apiDate
 */
export function formatApiDate(apiDate) {
  if (!apiDate) return ''
  const [year, month, day] = apiDate.split('-')
  return `${day}/${month}/${year}`
}

const capitalize = (text) => text.charAt(0).toUpperCase() + text.slice(1)

/** Local Date at noon for a YYYY-MM-DD string (noon: safe from DST shifts). */
function fromApiDate(apiDate) {
  const [year, month, day] = apiDate.split('-').map(Number)
  return new Date(year, month - 1, day, 12)
}

/**
 * Long pt-BR date, e.g. "Segunda-feira, 30 de novembro de 2026".
 * @param {string} apiDate - YYYY-MM-DD
 */
export function formatLongDate(apiDate) {
  if (!apiDate) return ''
  return capitalize(
    new Intl.DateTimeFormat('pt-BR', { dateStyle: 'full' }).format(fromApiDate(apiDate)),
  )
}

/**
 * Month name and year, e.g. "Novembro de 2026".
 * @param {number} year @param {number} month - 0-based
 */
export function formatMonthYear(year, month) {
  return capitalize(
    new Intl.DateTimeFormat('pt-BR', { month: 'long', year: 'numeric' }).format(
      new Date(year, month, 1, 12),
    ),
  )
}

/** Short weekday names, Sunday first: ['Dom', 'Seg', ..., 'Sáb']. */
export const WEEKDAY_LABELS = Array.from({ length: 7 }, (_, i) =>
  capitalize(
    new Intl.DateTimeFormat('pt-BR', { weekday: 'short' })
      .format(new Date(2024, 0, 7 + i, 12)) // 07/01/2024 was a Sunday
      .replace('.', ''),
  ),
)

/**
 * The days shown in a month view: whole weeks (Sunday to Saturday) from the
 * week of the 1st to the week of the last day, so 4 to 6 rows.
 * @param {number} year @param {number} month - 0-based
 * @returns {{ date: string, day: number, inMonth: boolean }[]} date as YYYY-MM-DD
 */
export function monthGrid(year, month) {
  const first = new Date(year, month, 1, 12)
  const lastDay = new Date(year, month + 1, 0, 12).getDate()
  const leading = first.getDay()
  const total = Math.ceil((leading + lastDay) / 7) * 7

  return Array.from({ length: total }, (_, i) => {
    const date = new Date(year, month, 1 - leading + i, 12)
    return {
      date: toApiDate(date.getFullYear(), date.getMonth(), date.getDate()),
      day: date.getDate(),
      inMonth: date.getMonth() === month,
    }
  })
}
