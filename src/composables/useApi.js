import { ref } from 'vue'

/**
 * Wraps an async service call with loading/error state management.
 *
 * @param {Function} serviceCall - async function that returns a promise
 * @returns {{ data, loading, error, execute }}
 *
 * @example
 * const { data, loading, error, execute } = useApi(productionService.getOrders)
 * await execute({ page: 1 })
 */
export function useApi(serviceCall) {
  const data = ref(null)
  const loading = ref(false)
  const error = ref(null)

  async function execute(...args) {
    loading.value = true
    error.value = null
    try {
      const response = await serviceCall(...args)
      data.value = response.data
      return response.data
    } catch (err) {
      error.value = err.response?.data?.message ?? err.message
      throw err
    } finally {
      loading.value = false
    }
  }

  return { data, loading, error, execute }
}
