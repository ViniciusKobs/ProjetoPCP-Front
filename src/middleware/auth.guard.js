import { useAuthStore } from '../stores/auth.store'

export async function authGuard(to, from, next) {
  const authStore = useAuthStore()

  const requiresAuth = to.matched.some((record) => record.meta.requiresAuth)
  const guestOnly = to.matched.some((record) => record.meta.guestOnly)

  if (requiresAuth && !authStore.isAuthenticated) {
    return next({ name: 'Login', query: { redirect: to.fullPath } })
  }

  if (guestOnly && authStore.isAuthenticated) {
    return next({ name: 'Dashboard' })
  }

  // Optional per-route restriction: meta: { roles: [USER_ROLE.ADMIN, ...] } (see constants/auth.js)
  const allowedRoles = to.meta.roles
  if (allowedRoles?.length && !authStore.hasRole(...allowedRoles)) {
    return next({ name: 'Dashboard' })
  }

  next()
}
