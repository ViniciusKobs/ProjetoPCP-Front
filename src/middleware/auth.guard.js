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

  const requiredPermission = to.meta.permission
  if (requiredPermission && !authStore.hasPermission(requiredPermission)) {
    return next({ name: 'Dashboard' })
  }

  next()
}
