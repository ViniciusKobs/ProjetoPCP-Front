/**
 * Common field validators for use in forms.
 * Each function returns an error string or null.
 */

/**
 * Password rules of the backend (AuthSchema in ProjetoPCP-Back), checked in the
 * same order: at least 8 characters, at most 72 bytes in UTF-8 (bcrypt's limit),
 * and at least one uppercase letter, lowercase letter, number and special
 * character (anything but letters, numbers and whitespace).
 */
export const PASSWORD_MIN_LENGTH = 8
export const PASSWORD_MAX_BYTES = 72

const PASSWORD_REQUIREMENTS = [
  { pattern: /[A-Z]/, label: '1 letra maiúscula' },
  { pattern: /[a-z]/, label: '1 letra minúscula' },
  // \p{Nd} (any decimal digit), like Python's \d.
  { pattern: /\p{Nd}/u, label: '1 número' },
  { pattern: /[^A-Za-z0-9\s]/u, label: '1 caractere especial' },
]

export const validators = {
  required: (value) => (!value && value !== 0 ? 'Campo obrigatório' : null),

  email: (value) => (value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value) ? 'E-mail inválido' : null),

  password: (value) => {
    if (!value) return null
    // Counts characters like Python's len() (a plain .length counts emoji etc. as 2).
    if ([...value].length < PASSWORD_MIN_LENGTH) {
      return `A senha deve ter no mínimo ${PASSWORD_MIN_LENGTH} caracteres`
    }
    if (new TextEncoder().encode(value).length > PASSWORD_MAX_BYTES) {
      return `A senha deve ter no máximo ${PASSWORD_MAX_BYTES} bytes`
    }
    const missing = PASSWORD_REQUIREMENTS.filter(({ pattern }) => !pattern.test(value))
    return missing.length
      ? `A senha deve conter ao menos: ${missing.map(({ label }) => label).join(', ')}`
      : null
  },
}
