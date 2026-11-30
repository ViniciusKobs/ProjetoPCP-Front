import { reactive } from 'vue'

/**
 * Loading/error/data state for a request that can be re-fired often (e.g. on
 * every filter change). Only the latest call's result is kept: if a newer call
 * starts before an older one finishes, the older response is ignored.
 *
 * @param {(...args) => Promise<any>} fetcher - resolves with the response body
 * @returns {{ data, loading, error, load }} reactive state + `load(...args)`
 *
 * @example
 * const materials = useLatestRequest(materialsService.getMaterials)
 * materials.load({ page: 1 })
 * // template: materials.loading, materials.data
 */
export function useLatestRequest(fetcher) {
  let latestId = 0

  const state = reactive({
    data: null,
    loading: false,
    error: false,
    async load(...args) {
      const id = ++latestId
      state.loading = true
      state.error = false
      try {
        const data = await fetcher(...args)
        if (id === latestId) state.data = data
      } catch {
        // The api interceptor already shows a toast with the error.
        if (id === latestId) state.error = true
      } finally {
        if (id === latestId) state.loading = false
      }
    },
  })

  return state
}
