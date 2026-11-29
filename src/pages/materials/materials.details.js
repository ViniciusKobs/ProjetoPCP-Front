// Fields of the material's "Detalhes" modal (format: see DetailsFields).

/** Material section; keys are GET /material/{id} keys. */
export const MATERIAL_DETAILS_FIELDS = [
  { key: 'codigo', label: 'Código' },
  { key: 'tipo', label: 'Tipo', type: 'enum' },
  { key: 'descricao', label: 'Descrição', cols: 12 },
  { key: 'unidade_medida', label: 'Unidade' },
  { key: 'prazo_reposicao_dias', label: 'Prazo de reposição (dias)', type: 'number' },
]

/**
 * Stock section; keys are GET /material/{id}/stock keys, plus `quantidade_livre`
 * (disponível − reservada), which MaterialsPage adds. Quantity labels get the
 * material's unit, e.g. "Disponível (KG)".
 * @param {string} unit - the material's unidade_medida
 */
export function stockDetailsFields(unit) {
  const withUnit = (label) => (unit ? `${label} (${unit})` : label)
  return [
    { key: 'quantidade_disponivel', label: withUnit('Disponível'), type: 'number', cols: 4 },
    { key: 'quantidade_reservada', label: withUnit('Reservada'), type: 'number', cols: 4 },
    { key: 'quantidade_livre', label: withUnit('Livre'), type: 'number', cols: 4 },
    { key: 'estoque_minimo', label: withUnit('Estoque mínimo'), type: 'number' },
    { key: 'data_atualizacao', label: 'Atualizado em', type: 'date' },
  ]
}
