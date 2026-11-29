// Fields of the material modals (format: src/utils/fields.js).

/**
 * "Entrada de estoque" modal (PUT /material/{id}/stock/add/{amount}). The
 * backend takes a whole number and doesn't refuse negative ones, so the field
 * only allows integers >= 1. The label gets the material's unit.
 * @param {string} unit - the material's unidade_medida
 */
export function stockEntryFields(unit) {
  return [
    {
      key: 'amount',
      label: unit ? `Quantidade (${unit})` : 'Quantidade',
      type: 'number',
      required: true,
      integer: true,
      min: 1,
    },
  ]
}
