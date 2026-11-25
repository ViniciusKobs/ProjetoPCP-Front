<script setup>
import { ref } from 'vue'
import ReportTableCard from '../../components/reports/ReportTableCard.vue'
import NewOrderButton from '../../components/orders/NewOrderButton.vue'
import FormDialog from '../../components/forms/FormDialog.vue'
import { ORDER_STATUS } from '../../constants/orders'
import { ordersService } from '../../services/orders.service'
import { useLatestRequest } from '../../composables/useLatestRequest'
import { defaultFilterValues, toFilterParams } from '../../utils/filters'
import { ORDER_FILTERS } from './orders.filters'
import { ORDER_FORM_FIELDS } from './orders.form'

// OrdersPage — create, edit and track production orders.

const PAGE_SIZE = 10

const page = ref(1)
/** Applied filters: { [queryParam]: value }. */
const filterValues = ref(defaultFilterValues(ORDER_FILTERS))

// TODO: check the response format after integrating with the backend
// (assumed: table report, see src/utils/reports.js).
const orders = useLatestRequest(ordersService.getOrders)

function loadOrders() {
  orders.load({ page: page.value, limit: PAGE_SIZE, ...toFilterParams(filterValues.value) })
}

function changePage(value) {
  page.value = value
  loadOrders()
}

function applyFilters(values) {
  filterValues.value = values
  page.value = 1
  loadOrders()
}

/** "Novo pedido" modal. */
const createOpen = ref(false)

loadOrders()
</script>

<template>
  <div>
    <div class="mb-10">
      <h1 class="text-h4 font-weight-bold mb-1">Pedidos</h1>
      <p class="text-body-2 text-medium-emphasis">
        Gerencie os pedidos em um só lugar.
      </p>
    </div>

    <ReportTableCard
      :page="page"
      :filter-values="filterValues"
      :filters="ORDER_FILTERS"
      :report="orders.data"
      :loading="orders.loading"
      :enums="{ status: ORDER_STATUS }"
      items-label="pedidos"
      empty-text="Nenhum pedido encontrado."
      @update:page="changePage"
      @update:filter-values="applyFilters"
      @refresh="loadOrders"
    >
      <template #actions>
        <NewOrderButton @click="createOpen = true" />
      </template>

      <template #cell-product="{ value }">
        <span class="text-body-2 font-weight-bold">{{ value }}</span>
      </template>
    </ReportTableCard>

    <!-- TODO: check the response format after integrating with the backend (POST /order; the result isn't used yet). -->
    <FormDialog
      v-model:open="createOpen"
      title="Novo pedido"
      submit-label="Criar pedido"
      :fields="ORDER_FORM_FIELDS"
      :submit="ordersService.createOrder"
      @success="loadOrders"
    />
  </div>
</template>
