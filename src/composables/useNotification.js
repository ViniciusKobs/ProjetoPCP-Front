import { useUiStore } from '../stores/ui.store'

/**
 * Convenience wrapper for triggering UI notifications.
 */
export function useNotification() {
  const uiStore = useUiStore()

  function success(message) {
    uiStore.addNotification({ type: 'success', message })
  }

  function error(message) {
    uiStore.addNotification({ type: 'error', message })
  }

  function warning(message) {
    uiStore.addNotification({ type: 'warning', message })
  }

  function info(message) {
    uiStore.addNotification({ type: 'info', message })
  }

  return { success, error, warning, info }
}
