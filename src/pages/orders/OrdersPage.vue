<script setup>
import { ref } from 'vue'
import PageHeader from '../../components/layout/PageHeader.vue'
import ReportTableCard from '../../components/reports/ReportTableCard.vue'
import TableCreateButton from '../../components/reports/TableCreateButton.vue'
import FormDialog from '../../components/forms/FormDialog.vue'
import DetailsDialog from '../../components/dialogs/DetailsDialog.vue'
import { ORDER_PRIORITY_BY_NAME, ORDER_PRIORITY_LABELS, ORDER_STATUS } from '../../constants/orders'
import { ordersService } from '../../services/orders.service'
import { clientsService } from '../../services/clients.service'
import { useReportTable } from '../../composables/useReportTable'
import { fromApiTable } from '../../utils/reports'
import { ORDER_FILTERS } from './orders.filters'
import { ORDER_EDIT_FIELDS, ORDER_FORM_FIELDS } from './orders.form'
import { ORDER_DETAILS_FIELDS } from './orders.details'

// OrdersPage — create, edit and track orders.

/** Pagination is the backend's: without `pagination` in its response, the footer is hidden. */
async function fetchOrders(params) {
  return fromApiTable(await ordersService.getOrders(params), { title: 'Pedidos' })
}

const table = useReportTable({ fetch: fetchOrders, filters: ORDER_FILTERS })

const enums = { status: ORDER_STATUS, prioridade: ORDER_PRIORITY_LABELS }

/** "Novo pedido" modal. */
const createOpen = ref(false)

/** Row the view/edit modals act on (a table row: { [colKey]: value }). */
const selected = ref(null)
const viewOpen = ref(false)
const editOpen = ref(false)

/** The order plus its client's name (the order only has the client's id). */
async function loadOrderDetails() {
  const order = await ordersService.getOrder(selected.value.id)
  const client = await clientsService.getClient(order.cliente_id).catch(() => null)
  return { ...order, cliente: client?.nome ?? order.cliente_id }
}

function updatePriority({ priority }) {
  return ordersService.updatePriority(selected.value.id, priority)
}

/** Opens one of the modals above for the clicked row. */
function openFor(dialog) {
  return (row) => {
    selected.value = row
    dialog.value = true
  }
}

/**
 * Buttons of the table's "Ações" column; each callback gets the clicked row.
 * Format: { icon, color?, label?, callback: (row) => any, hidden?: (row) => boolean }
 * (see ReportTableCard).
 */
const rowActions = [
  { icon: 'mdi-eye-outline', label: 'Ver detalhes', callback: openFor(viewOpen) },
  { icon: 'mdi-pencil-outline', label: 'Editar', callback: openFor(editOpen) },
]
</script>

<template>
  <div>
    <PageHeader title="Pedidos" description="Gerencie os pedidos em um só lugar." />

    <ReportTableCard
      :page="table.page"
      :filter-values="table.filterValues"
      :filters="ORDER_FILTERS"
      :order-by="table.orderBy"
      sortable
      :report="table.data"
      :loading="table.loading"
      :enums="enums"
      :row-actions="rowActions"
      items-label="pedidos"
      empty-text="Nenhum pedido encontrado."
      @update:page="table.changePage"
      @update:filter-values="table.applyFilters"
      @update:order-by="table.changeOrderBy"
      @refresh="table.load"
    >
      <template #actions>
        <TableCreateButton label="Novo pedido" :callback="() => (createOpen = true)" />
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

    <DetailsDialog
      v-model:open="viewOpen"
      :title="`Pedido ${selected?.numero ?? ''}`"
      :fields="ORDER_DETAILS_FIELDS"
      :enums="enums"
      :load="loadOrderDetails"
    />

    <FormDialog
      v-model:open="editOpen"
      :title="`Editar pedido ${selected?.numero ?? ''}`"
      :fields="ORDER_EDIT_FIELDS"
      :initial-values="{ priority: ORDER_PRIORITY_BY_NAME[selected?.prioridade] }"
      :submit="updatePriority"
      :max-width="400"
      @success="table.load"
    />
  </div>
</template>
