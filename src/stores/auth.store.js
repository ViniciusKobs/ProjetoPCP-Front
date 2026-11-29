import { defineStore } from 'pinia'
import { computed } from 'vue'
import { useStorage } from '@vueuse/core'
import { STORAGE_KEYS } from '../constants'

const EMPTY_SESSION = {
  name: null,
  email: null,
  role: null,
  token: null,
}

/**
 * Logged-in user session, persisted to localStorage (and kept in sync across
 * tabs) under STORAGE_KEYS.AUTH. Usable from anywhere via useAuthStore().
 */
export const useAuthStore = defineStore('auth', () => {
  const session = useStorage(STORAGE_KEYS.AUTH, { ...EMPTY_SESSION }, localStorage, {
    mergeDefaults: true,
  })

  const name = computed(() => session.value.name)
  const email = computed(() => session.value.email)
  const role = computed(() => session.value.role)
  const token = computed(() => session.value.token)
  const isAuthenticated = computed(() => !!session.value.token)

  /**
   * Saves the user returned by authService.login. Only known fields are kept.
   * @param {{ name: string, email: string, role: number, token: string }} user - role: see USER_ROLE
   */
  function setSession({ name, email, role, token }) {
    session.value = { name, email, role, token }
  }

  /** @param {...number} roles - USER_ROLE values */
  function hasRole(...roles) {
    return roles.includes(session.value.role)
  }

  /** Local only: the backend has no logout route, so just clear the session. */
  function logout() {
    session.value = { ...EMPTY_SESSION }
  }

  return {
    name,
    email,
    role,
    token,
    isAuthenticated,
    setSession,
    hasRole,
    logout,
  }
})
