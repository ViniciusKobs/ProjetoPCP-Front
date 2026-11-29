// Date-range helpers that build YYYY-MM-DD strings from local calendar values.
// They avoid `Date#toISOString`, which converts to UTC and can shift the day
// (e.g. midnight of 01/01 in Brazil is still 31/12 in some cases).

const pad = (n) => String(n).padStart(2, '0')

/** @param {number} year @param {number} month - 0-based (0 = January) */
function toApiDate(year, month, day) {
  return `${year}-${pad(month + 1)}-${pad(day)}`
}

/** Number of days in a month. @param {number} month - 0-based */
function daysInMonth(year, month) {
  return new Date(year, month + 1, 0).getDate()
}

/** Today as YYYY-MM-DD, in local time. */
export function todayApiDate() {
  const now = new Date()
  return toApiDate(now.getFullYear(), now.getMonth(), now.getDate())
}

/**
 * First and last day of a month.
 * @param {number} year
 * @param {number} month - 0-based (0 = January)
 * @returns {{ start_date: string, end_date: string }}
 */
export function monthRange(year, month) {
  return {
    start_date: toApiDate(year, month, 1),
    end_date: toApiDate(year, month, daysInMonth(year, month)),
  }
}

/**
 * First and last day of a year.
 * @param {number} year
 * @returns {{ start_date: string, end_date: string }}
 */
export function yearRange(year) {
  return {
    start_date: toApiDate(year, 0, 1),
    end_date: toApiDate(year, 11, 31),
  }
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
