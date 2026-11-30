<script setup>
import { ref } from 'vue'
import PageHeader from '../../components/layout/PageHeader.vue'
import ReportTableCard from '../../components/reports/ReportTableCard.vue'
import FormDialog from '../../components/forms/FormDialog.vue'
import TableCreateButton from '../../components/reports/TableCreateButton.vue'
import DetailsDialog from '../../components/dialogs/DetailsDialog.vue'
import ConfirmDialog from '../../components/dialogs/ConfirmDialog.vue'
import { ORDER_PRIORITY_BY_NAME, ORDER_PRIORITY_LABELS } from '../../constants/orders'
import {
  ACTION_STATUSES,
  MOVABLE_STATUS,
  OUTSIDE_SEQUENCE,
  PRODUCTION_ORDER_STATUS,
} from '../../constants/production-orders'
import { useReportTable } from '../../composables/useReportTable'
import { productionOrdersService } from '../../services/production-orders.service'
import { fromApiTable, formatReportValue } from '../../utils/reports'
import { PRODUCTION_ORDER_FILTERS } from './production-orders.filters'
import {
  PRODUCTION_ORDER_EDIT_FIELDS,
  PRODUCTION_ORDER_FORM_FIELDS,
} from './production-orders.form'
import { PRODUCTION_ORDER_DETAILS_FIELDS } from './production-orders.details'

// ProductionOrdersPage — create and track production orders, their queue and production.

/** Pagination is the backend's: without `pagination` in its response, the footer is hidden. */
async function fetchProductionOrders(params) {
  return fromApiTable(await productionOrdersService.getProductionOrders(params), {
    title: 'Ordens de Produção',
  })
}

const table = useReportTable({ fetch: fetchProductionOrders, filters: PRODUCTION_ORDER_FILTERS })

// Production orders use the same priority names as orders.
const enums = { status: PRODUCTION_ORDER_STATUS, prioridade: ORDER_PRIORITY_LABELS }

/** "Nova ordem" modal. */
const createOpen = ref(false)

/** Row the view/edit modals act on (a table row: { [colKey]: value }). */
const selected = ref(null)
const viewOpen = ref(false)
const editOpen = ref(false)

/** Out-of-queue orders (-1) show "—" in the modal, as in the table. */
async function loadDetails() {
  const order = await productionOrdersService.getProductionOrder(selected.value.id)
  const outside = order.sequencia_programacao === OUTSIDE_SEQUENCE
  return { ...order, sequencia_programacao: outside ? null : order.sequencia_programacao }
}

function updatePriority({ priority }) {
  return productionOrdersService.updatePriority(selected.value.id, priority)
}

/** Opens one of the modals above for the clicked row. */
function openFor(dialog) {
  return (row) => {
    selected.value = row
    dialog.value = true
  }
}

function canMove(row) {
  return row.status === MOVABLE_STATUS && row.sequencia_programacao !== OUTSIDE_SEQUENCE
}

/**
 * Moves the order `step` positions in the queue (-1 = earlier, +1 = later) and
 * reloads the table. The backend swaps it with the order at the new position.
 */
function moveInQueue(step) {
  return async (row) => {
    await productionOrdersService.updateSequenceNumber(row.id, row.sequencia_programacao + step)
    table.load()
  }
}

/**
 * Actions that change the order's status, each confirmed in ConfirmDialog
 * (its message is in the template, by `key`).
 */
const STATUS_ACTIONS = {
  start: {
    key: 'start',
    icon: 'mdi-play',
    color: 'success',
    label: 'Iniciar produção',
    confirmLabel: 'Iniciar',
    run: productionOrdersService.start,
  },
  produce: {
    key: 'produce',
    icon: 'mdi-package-variant-plus',
    color: 'info',
    label: 'Registrar lote produzido',
    confirmLabel: 'Registrar lote',
    run: productionOrdersService.produce,
  },
  cancel: {
    key: 'cancel',
    icon: 'mdi-close-circle-outline',
    color: 'error',
    label: 'Cancelar ordem',
    confirmLabel: 'Cancelar ordem',
    run: productionOrdersService.cancel,
  },
}

const confirmOpen = ref(false)
/** STATUS_ACTIONS entry being confirmed for `selected`. */
const pendingAction = ref(STATUS_ACTIONS.start)

function confirmAction() {
  return pendingAction.value.run(selected.value.id)
}

/** Row action that opens the confirmation for a STATUS_ACTIONS entry. */
function statusAction(action) {
  return {
    icon: action.icon,
    color: action.color,
    label: action.label,
    callback: (row) => {
      selected.value = row
      pendingAction.value = action
      confirmOpen.value = true
    },
    hidden: (row) => !ACTION_STATUSES[action.key].includes(row.status),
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
  {
    icon: 'mdi-arrow-up',
    label: 'Antecipar na fila',
    callback: moveInQueue(-1),
    hidden: (row) => !canMove(row) || row.sequencia_programacao === 0,
  },
  {
    icon: 'mdi-arrow-down',
    label: 'Adiar na fila',
    callback: moveInQueue(+1),
    hidden: (row) => !canMove(row),
  },
  statusAction(STATUS_ACTIONS.start),
  statusAction(STATUS_ACTIONS.produce),
  statusAction(STATUS_ACTIONS.cancel),
]
</script>

<template>
  <div>
    <PageHeader
      title="Ordens de Produção"
      description="Acompanhe as ordens de produção em um só lugar."
    />

    <ReportTableCard
      :page="table.page"
      :filter-values="table.filterValues"
      :filters="PRODUCTION_ORDER_FILTERS"
      :order-by="table.orderBy"
      sortable
      :report="table.data"
      :loading="table.loading"
      :enums="enums"
      :row-actions="rowActions"
      items-label="ordens de produção"
      empty-text="Nenhuma ordem de produção encontrada."
      @update:page="table.changePage"
      @update:filter-values="table.applyFilters"
      @update:order-by="table.changeOrderBy"
      @refresh="table.load"
    >
      <template #actions>
        <TableCreateButton label="Nova ordem" :callback="() => (createOpen = true)" />
      </template>

      <template #cell-numero="{ value }">
        <span class="text-body-2 font-weight-bold">{{ value }}</span>
      </template>

      <!-- Concluded/cancelled orders are out of the queue (sequencia_programacao = -1). -->
      <template #cell-sequencia_programacao="{ value }">
        <span class="text-body-2">
          {{ value === OUTSIDE_SEQUENCE ? '—' : formatReportValue(value, 'number') }}
        </span>
      </template>
    </ReportTableCard>

    <!-- POST /production-order/ answers only `info` (shown as a toast); the table reloads on success. -->
    <FormDialog
      v-model:open="createOpen"
      title="Nova ordem de produção"
      submit-label="Criar ordem"
      :fields="PRODUCTION_ORDER_FORM_FIELDS"
      :submit="productionOrdersService.createProductionOrder"
      @success="table.load"
    />

    <DetailsDialog
      v-model:open="viewOpen"
      :title="`Ordem de produção ${selected?.numero ?? ''}`"
      :fields="PRODUCTION_ORDER_DETAILS_FIELDS"
      :enums="enums"
      :load="loadDetails"
    />

    <FormDialog
      v-model:open="editOpen"
      :title="`Editar ordem de produção ${selected?.numero ?? ''}`"
      :fields="PRODUCTION_ORDER_EDIT_FIELDS"
      :initial-values="{ priority: ORDER_PRIORITY_BY_NAME[selected?.prioridade] }"
      :submit="updatePriority"
      :max-width="400"
      @success="table.load"
    />

    <ConfirmDialog
      v-model:open="confirmOpen"
      :title="`${pendingAction.label} ${selected?.numero ?? ''}`"
      :confirm-label="pendingAction.confirmLabel"
      :confirm-color="pendingAction.color"
      :confirm="confirmAction"
      @success="table.load"
    >
      <template v-if="selected && pendingAction.key === 'start'">
        Iniciar a produção da ordem <strong>{{ selected.numero }}</strong>? Os materiais para
        {{ formatReportValue(selected.quantidade_planejada, 'number') }} unidades de
        {{ selected.produto_codigo }}
        serão reservados no estoque.
      </template>

      <template v-else-if="selected && pendingAction.key === 'produce'">
        Registrar a produção de um lote da ordem <strong>{{ selected.numero }}</strong>? Os
        materiais do lote serão consumidos do estoque. Produzido até agora:
        {{ formatReportValue(selected.quantidade_produzida, 'number') }} de
        {{ formatReportValue(selected.quantidade_planejada, 'number') }}.
      </template>

      <template v-else-if="selected && pendingAction.key === 'cancel'">
        Cancelar a ordem <strong>{{ selected.numero }}</strong>? Ela sai da fila de produção e não
        pode ser retomada.
        <template v-if="selected.status === 'em_producao'">
          Os materiais já reservados para ela continuam reservados no estoque.
        </template>
      </template>
    </ConfirmDialog>
  </div>
</template>
