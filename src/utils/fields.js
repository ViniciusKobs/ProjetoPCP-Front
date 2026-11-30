// Field configuration shared by the generic modals (FormDialog, ReportFiltersDialog).
// Each modal receives an array of fields and renders them in array order with
// <FormField>. Values are an object keyed by each field's `key`.
//
//   {
//     key:          string   — value key (request body key / query param)
//     label:        string   — text shown on the input
//     type:         'text' | 'number' | 'date' | 'select' | 'radio' | 'checkbox'
//     placeholder?: string
//     default?:     any      — initial value (and value after "Limpar" in filters)
//     cols?:        number   — FormDialog only: width on md+ screens, 1–12 (default 12)
//
//     // validation (FormDialog)
//     required?:    boolean
//     min?, max?:   number   — 'number' only
//     integer?:     boolean  — 'number' only
//
//     // options ('select', 'radio', 'checkbox' group)
//     options?:      [{ label, value }]
//     multiple?:     boolean  — 'select': pick several options (value is an array)
//     searchable?:   boolean  — 'select': adds a search box filtering `options`
//     fetchOptions?: async (search: string) => [{ label, value }]
//                    — 'select': searches on the server instead of using `options`
//                      (for long lists, e.g. products). Implies `searchable`.
//   }
//
// 'checkbox' without `options` is a single on/off box (value: boolean);
// with `options` it's a group (value: array of the checked option values).

/** Empty value of a field, by type. */
function emptyValue(field) {
  switch (field.type) {
    case 'select':
      return field.multiple ? [] : null
    case 'checkbox':
      return field.options ? [] : false
    case 'text':
    case 'date':
      return ''
    default:
      return null
  }
}

/** The value a field starts with. */
export function defaultFieldValue(field) {
  return field.default !== undefined ? structuredClone(field.default) : emptyValue(field)
}

/** Initial values for every field: { [key]: value }. */
export function defaultFieldValues(fields = []) {
  return Object.fromEntries(fields.map((field) => [field.key, defaultFieldValue(field)]))
}

export function isEmptyValue(value) {
  return (
    value === null ||
    value === undefined ||
    value === '' ||
    value === false ||
    (Array.isArray(value) && !value.length)
  )
}

/** Vuetify validation rules from a field's config. */
export function fieldRules(field) {
  const rules = []
  if (field.required) {
    rules.push(
      (value) =>
        (!isEmptyValue(value) && !(field.type === 'number' && Number.isNaN(value))) ||
        'Campo obrigatório',
    )
  }
  if (field.type === 'number') {
    const isSet = (value) => value !== null && value !== '' && value !== undefined
    if (field.integer)
      rules.push((value) => !isSet(value) || Number.isInteger(value) || 'Informe um número inteiro')
    if (field.min !== undefined)
      rules.push((value) => !isSet(value) || value >= field.min || `Mínimo ${field.min}`)
    if (field.max !== undefined)
      rules.push((value) => !isSet(value) || value <= field.max || `Máximo ${field.max}`)
  }
  return rules
}
