import { ref, computed } from 'vue'

/**
 * Pagination state management.
 *
 * @param {object} options
 * @param {number} options.initialPage
 * @param {number} options.initialPerPage
 */
export function usePagination({ initialPage = 1, initialPerPage = 20 } = {}) {
  const page = ref(initialPage)
  const perPage = ref(initialPerPage)
  const total = ref(0)

  const totalPages = computed(() => Math.ceil(total.value / perPage.value))
  const hasNextPage = computed(() => page.value < totalPages.value)
  const hasPrevPage = computed(() => page.value > 1)

  function nextPage() {
    if (hasNextPage.value) page.value++
  }

  function prevPage() {
    if (hasPrevPage.value) page.value--
  }

  function goToPage(n) {
    if (n >= 1 && n <= totalPages.value) page.value = n
  }

  function setTotal(n) {
    total.value = n
  }

  function reset() {
    page.value = initialPage
  }

  return {
    page,
    perPage,
    total,
    totalPages,
    hasNextPage,
    hasPrevPage,
    nextPage,
    prevPage,
    goToPage,
    setTotal,
    reset,
  }
}
