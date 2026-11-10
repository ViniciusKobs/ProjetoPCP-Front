import { ref } from 'vue'

/**
 * Programmatic confirmation dialog state.
 * Wire this to a ConfirmDialog component in DefaultLayout.
 */
export function useConfirm() {
  const visible = ref(false)
  const options = ref({})
  let resolveFn = null

  function confirm({ title = 'Confirmar', message, confirmText = 'Confirmar', cancelText = 'Cancelar', danger = false } = {}) {
    options.value = { title, message, confirmText, cancelText, danger }
    visible.value = true
    return new Promise((resolve) => {
      resolveFn = resolve
    })
  }

  function onConfirm() {
    visible.value = false
    resolveFn?.(true)
  }

  function onCancel() {
    visible.value = false
    resolveFn?.(false)
  }

  return {
    visible,
    options,
    confirm,
    onConfirm,
    onCancel,
  }
}
