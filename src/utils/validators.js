/**
 * Common field validators for use in forms.
 * Each function returns an error string or null.
 */

export const validators = {
  required: (value) => (!value && value !== 0 ? 'Campo obrigatório' : null),

  minLength: (min) => (value) =>
    value && value.length < min ? `Mínimo de ${min} caracteres` : null,

  email: (value) => (value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value) ? 'E-mail inválido' : null),
}
