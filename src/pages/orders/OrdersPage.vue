<script setup>
import { ref } from 'vue'
import PageHeader from '../../components/layout/PageHeader.vue'
import ReportTableCard from '../../components/reports/ReportTableCard.vue'
import NewOrderButton from '../../components/orders/NewOrderButton.vue'
import FormDialog from '../../components/forms/FormDialog.vue'
import { ORDER_PRIORITY_LABELS, ORDER_STATUS } from '../../constants/orders'
import { ordersService } from '../../services/orders.service'
import { useReportTable } from '../../composables/useReportTable'
import { fromApiTable } from '../../utils/reports'
import { ORDER_FILTERS } from './orders.filters'
import { ORDER_FORM_FIELDS } from './orders.form'

// OrdersPage — create, edit and track orders.

/** Pagination is the backend's: without `pagination` in its response, the footer is hidden. */
async function fetchOrders(params) {
  return fromApiTable(await ordersService.getOrders(params), { title: 'Pedidos' })
}

const table = useReportTable({ fetch: fetchOrders, filters: ORDER_FILTERS })

const enums = { status: ORDER_STATUS, prioridade: ORDER_PRIORITY_LABELS }

/** "Novo pedido" modal. */
const createOpen = ref(false)

/**
 * Buttons of the table's "Ações" column; each callback gets the clicked row.
 * Format: { icon, color?, label?, callback: (row) => any, hidden?: (row) => boolean }
 * (see ReportTableCard). While empty, the column is hidden.
 */
const rowActions = []
</script>

<template>
  <div>
    <PageHeader title="Pedidos" description="Gerencie os pedidos em um só lugar." />

    <ReportTableCard
      :page="table.page"
      :filter-values="table.filterValues"
      :filters="ORDER_FILTERS"
      :report="table.data"
      :loading="table.loading"
      :enums="enums"
      :row-actions="rowActions"
      items-label="pedidos"
      empty-text="Nenhum pedido encontrado."
      @update:page="table.changePage"
      @update:filter-values="table.applyFilters"
      @refresh="table.load"
    >
      <template #actions>
        <NewOrderButton @click="createOpen = true" />
      </template>

      <template #cell-numero="{ value }">
        <span class="text-body-2 font-weight-bold">{{ value }}</span>
      </template>
    </ReportTableCard>

    <!-- POST /order/ answers only `info` (shown as a toast); the table reloads on success. -->
    <FormDialog
      v-model:open="createOpen"
      title="Novo pedido"
      submit-label="Criar pedido"
      :fields="ORDER_FORM_FIELDS"
      :submit="ordersService.createOrder"
      @success="table.load"
    />
  </div>
</template>
