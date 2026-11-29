import { computed, reactive, ref } from 'vue'
import { useLatestRequest } from './useLatestRequest'
import { defaultFilterValues, toFilterParams } from '../utils/filters'
import { ORDER_BY_PARAM } from '../utils/ordering'

/**
 * State for a page built around a ReportTableCard: current page, applied
 * filters, ordering and the table request. Every request sends
 * { page, limit, ...filters, order_by? } as query params (order_by only while
 * a column is ordered; format: src/utils/ordering.js).
 *
 * Without `fetch` (page not implemented yet) nothing is requested and the
 * table shows its "not implemented" notice.
 *
 * @param {object} options
 * @param {(params) => Promise<any>} [options.fetch] - service call that returns the table report
 * @param {Array} [options.filters] - filter fields (src/utils/filters.js)
 * @param {number} [options.pageSize]
 *
 * @example
 * const table = useReportTable({ fetch: ordersService.getOrders, filters: ORDER_FILTERS })
 * // <ReportTableCard :page="table.page" :filter-values="table.filterValues" :filters="ORDER_FILTERS"
 * //   :order-by="table.orderBy" :report="table.data" :loading="table.loading"
 * //   @update:page="table.changePage" @update:filter-values="table.applyFilters"
 * //   @update:order-by="table.changeOrderBy" @refresh="table.load">
 */
export function useReportTable({ fetch = null, filters = [], pageSize = 10 } = {}) {
  const page = ref(1)
  /** Applied filters: { [queryParam]: value }. */
  const filterValues = ref(defaultFilterValues(filters))
  /** Applied ordering: 'colKey' (asc), '-colKey' (desc) or null. */
  const orderBy = ref(null)
  const request = fetch ? useLatestRequest(fetch) : null

  function load() {
    request?.load({
      page: page.value,
      limit: pageSize,
      ...toFilterParams(filterValues.value),
      ...(orderBy.value && { [ORDER_BY_PARAM]: orderBy.value }),
    })
  }

  function changePage(value) {
    page.value = value
    load()
  }

  function applyFilters(values) {
    filterValues.value = values
    page.value = 1
    load()
  }

  function changeOrderBy(value) {
    orderBy.value = value
    page.value = 1
    load()
  }

  load()

  return reactive({
    page,
    filterValues,
    orderBy,
    data: computed(() => request?.data ?? null),
    loading: computed(() => request?.loading ?? false),
    load,
    changePage,
    applyFilters,
    changeOrderBy,
  })
}
