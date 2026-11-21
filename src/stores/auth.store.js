import { defineStore } from 'pinia'
import { computed } from 'vue'
import { useStorage } from '@vueuse/core'
import { STORAGE_KEYS } from '../constants'

const EMPTY_SESSION = {
  username: null,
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

  const username = computed(() => session.value.username)
  const name = computed(() => session.value.name)
  const email = computed(() => session.value.email)
  const role = computed(() => session.value.role)
  const token = computed(() => session.value.token)
  const isAuthenticated = computed(() => !!session.value.token)

  /** Saves the user returned by the API. Only known fields are kept (never `info`). */
  function setSession({ username, name, email, role, token }) {
    session.value = { username, name, email, role, token }
  }

  function hasRole(...roles) {
    return roles.includes(session.value.role)
  }

  function logout() {
    session.value = { ...EMPTY_SESSION }
  }

  return {
    username,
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
