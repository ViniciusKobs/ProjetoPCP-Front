/** User role enum (`role` claim of the JWT), as numbers sent by the backend. */
export const USER_ROLE = {
  ADMIN: 0,
}

/** Display label for each user role. */
export const USER_ROLE_LABELS = {
  [USER_ROLE.ADMIN]: 'Administrador',
}
