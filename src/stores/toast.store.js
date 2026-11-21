import { defineStore } from 'pinia'
import { ref } from 'vue'
import { INFO_TYPE, TOAST_TIMEOUT_MS } from '../constants'

const COLOR_BY_TYPE = {
  [INFO_TYPE.SUCCESS]: 'success',
  [INFO_TYPE.WARNING]: 'warning',
  [INFO_TYPE.ERROR]: 'error',
}

/**
 * Global toast handler. Rendered by <AppToast /> in the top right corner.
 *
 * Every API response carries an `info` object ({ message, type }); the axios
 * interceptor passes it to `handleInfo`, which decides whether to show it.
 */
export const useToastStore = defineStore('toast', () => {
  /** Toasts currently on screen: { id, message, color } */
  const toasts = ref([])
  let nextId = 0

  /** @param {{ message?: string, type?: number } | null | undefined} info */
  function handleInfo(info) {
    if (!info || !info.message || !info.type) return
    const color = COLOR_BY_TYPE[info.type]
    const id = nextId++
    toasts.value.push({ id, message: info.message, color })
    setTimeout(() => dismiss(id), TOAST_TIMEOUT_MS)
  }

  function dismiss(id) {
    toasts.value = toasts.value.filter((toast) => toast.id !== id)
  }

  const success = (message) => handleInfo({ message, type: INFO_TYPE.SUCCESS })
  const warning = (message) => handleInfo({ message, type: INFO_TYPE.WARNING })
  const error = (message) => handleInfo({ message, type: INFO_TYPE.ERROR })

  return { toasts, handleInfo, dismiss, success, warning, error }
})
