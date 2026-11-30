<script setup>
import { computed, ref } from 'vue'
import PageHeader from '../../components/layout/PageHeader.vue'
import ReportTableCard from '../../components/reports/ReportTableCard.vue'
import DetailsDialog from '../../components/dialogs/DetailsDialog.vue'
import DetailsFields from '../../components/dialogs/DetailsFields.vue'
import FormDialog from '../../components/forms/FormDialog.vue'
import { MATERIAL_TYPE } from '../../constants/materials'
import { useReportTable } from '../../composables/useReportTable'
import { materialsService } from '../../services/materials.service'
import { fromApiTable } from '../../utils/reports'
import { MATERIAL_FILTERS } from './materials.filters'
import { MATERIAL_DETAILS_FIELDS, stockDetailsFields } from './materials.details'
import { stockEntryFields } from './materials.form'

// MaterialsPage — list materials and see each one's stock.
// The backend only reads materials (GET /material/all, /material/{id}); they
// are created through the import routes. Stock: GET /material/{id}/stock and
// PUT /material/{id}/stock/add/{amount}.

/** Pagination is the backend's: without `pagination` in its response, the footer is hidden. */
async function fetchMaterials(params) {
  return fromApiTable(await materialsService.getMaterials(params), { title: 'Materiais' })
}

const table = useReportTable({ fetch: fetchMaterials, filters: MATERIAL_FILTERS })

const enums = { tipo: MATERIAL_TYPE }

/** Row the modals act on (a table row: { [colKey]: value }). */
const selected = ref(null)
const viewOpen = ref(false)
const stockEntryOpen = ref(false)

const stockEntryFormFields = computed(() => stockEntryFields(selected.value?.unidade_medida))

function addStock({ amount }) {
  return materialsService.addStock(selected.value.id, amount)
}

/** Opens one of the modals above for the clicked row. */
function openFor(dialog) {
  return (row) => {
    selected.value = row
    dialog.value = true
  }
}

/** The selected material's stock, plus `quantidade_livre`; null if it failed to load. */
const stock = ref(null)
const stockFields = computed(() => stockDetailsFields(selected.value?.unidade_medida))

/**
 * The modal loads the material; its stock is requested at the same time. If
 * only the stock fails, the material still shows (with a notice in its place).
 */
async function loadDetails() {
  const id = selected.value.id
  stock.value = null
  const stockRequest = materialsService.getStock(id).catch(() => null)
  const material = await materialsService.getMaterial(id)
  const loaded = await stockRequest
  stock.value = loaded && {
    ...loaded,
    // Reserved stock is part of the available stock.
    quantidade_livre: loaded.quantidade_disponivel - loaded.quantidade_reservada,
  }
  return material
}

/**
 * Buttons of the table's "Ações" column; each callback gets the clicked row.
 * Format: { icon, color?, label?, callback: (row) => any, hidden?: (row) => boolean }
 * (see ReportTableCard).
 */
const rowActions = [
  { icon: 'mdi-eye-outline', label: 'Ver detalhes', callback: openFor(viewOpen) },
  {
    icon: 'mdi-tray-arrow-down',
    color: 'success',
    label: 'Dar entrada no estoque',
    callback: openFor(stockEntryOpen),
  },
]
</script>

<template>
  <div>
    <PageHeader
      title="Materiais e Estoque"
      description="Controle os materiais e o estoque em um só lugar."
    />

    <ReportTableCard
      :page="table.page"
      :filter-values="table.filterValues"
      :filters="MATERIAL_FILTERS"
      :order-by="table.orderBy"
      sortable
      :report="table.data"
      :loading="table.loading"
      :enums="enums"
      :row-actions="rowActions"
      items-label="materiais"
      empty-text="Nenhum material encontrado."
      @update:page="table.changePage"
      @update:filter-values="table.applyFilters"
      @update:order-by="table.changeOrderBy"
      @refresh="table.load"
    >
      <template #cell-codigo="{ value }">
        <span class="text-body-2 font-weight-bold">{{ value }}</span>
      </template>
    </ReportTableCard>

    <DetailsDialog
      v-model:open="viewOpen"
      :title="`Material ${selected?.codigo ?? ''}`"
      :fields="MATERIAL_DETAILS_FIELDS"
      :enums="enums"
      :load="loadDetails"
    >
      <v-divider class="my-4" />
      <div class="text-subtitle-2 font-weight-bold mb-3">Estoque</div>

      <DetailsFields v-if="stock" :fields="stockFields" :record="stock" />
      <div v-else class="text-body-2 text-medium-emphasis">
        Não foi possível carregar o estoque deste material.
      </div>
    </DetailsDialog>

    <!-- The table has no stock columns, so there is nothing to reload on success; the toast confirms it. -->
    <FormDialog
      v-model:open="stockEntryOpen"
      :title="`Entrada de estoque ${selected?.codigo ?? ''}`"
      submit-label="Dar entrada"
      :fields="stockEntryFormFields"
      :submit="addStock"
      :max-width="400"
    />
  </div>
</template>
