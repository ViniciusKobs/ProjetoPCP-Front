// Filter configuration for report tables (ReportTableCard `filters` prop).
//
// Filters have a single effect: each field becomes a query parameter on the
// table's request (?<key>=<value>). Changes are applied when the filters modal
// closes or "Aplicar filtros" is clicked.
//
// Fields use the shared field format (src/utils/fields.js); `key` is the
// query parameter name. Empty values (null, '', [], false) mean "no filter"
// and are left out of the request params. Multiple values (multiple selects,
// checkbox groups) are sent as one comma-separated param
// (?status=pendente,atendido); the backend splits them.

import { defaultFieldValues, isEmptyValue } from './fields'

/** Initial values for every filter: { [key]: value }. */
export const defaultFilterValues = defaultFieldValues

/**
 * [{ label, value }] for a select, from an enum map like ORDER_STATUS
 * ({ value: { label, color } }); the values are the map's keys.
 */
export function enumOptions(enumMap) {
  return Object.entries(enumMap).map(([value, { label }]) => ({ label, value }))
}

/** Number of fields with a value, for the badge on the "Filtros" button. */
export function countActiveFilters(values = {}) {
  return Object.values(values).filter((value) => !isEmptyValue(value)).length
}

/** Values without the empty ones, ready to send as request params (arrays joined with commas). */
export function toFilterParams(values = {}) {
  return Object.fromEntries(
    Object.entries(values)
      .filter(([, value]) => !isEmptyValue(value))
      .map(([key, value]) => [key, Array.isArray(value) ? value.join(',') : value]),
  )
}
