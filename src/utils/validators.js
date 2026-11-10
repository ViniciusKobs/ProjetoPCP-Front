/**
 * Common field validators for use in forms.
 * Each function returns an error string or null.
 */

export const validators = {
  required: (value) => (!value && value !== 0 ? 'Campo obrigatório' : null),

  minLength: (min) => (value) =>
    value && value.length < min ? `Mínimo ${min} caracteres` : null,

  maxLength: (max) => (value) =>
    value && value.length > max ? `Máximo ${max} caracteres` : null,

  email: (value) =>
    value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value) ? 'E-mail inválido' : null,

  positiveNumber: (value) =>
    value !== null && value !== '' && Number(value) <= 0 ? 'Deve ser maior que zero' : null,

  cnpj: (value) => {
    if (!value) return null
    const cleaned = value.replace(/\D/g, '')
    return cleaned.length !== 14 ? 'CNPJ inválido' : null
  },
}
