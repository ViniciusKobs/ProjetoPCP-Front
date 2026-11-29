<script setup>
import { ref } from 'vue'
import PageHeader from '../../components/layout/PageHeader.vue'
import ReportTableCard from '../../components/reports/ReportTableCard.vue'
import DetailsDialog from '../../components/dialogs/DetailsDialog.vue'
import { PRODUCT_ACTIVE } from '../../constants/products'
import { useReportTable } from '../../composables/useReportTable'
import { useLatestRequest } from '../../composables/useLatestRequest'
import { productsService } from '../../services/products.service'
import { fromApiTable } from '../../utils/reports'
import { PRODUCT_FILTERS } from './products.filters'
import { PRODUCT_DETAILS_FIELDS } from './products.details'

// ProductsPage — list products and see each one's structure.
// The backend only reads products (GET /product/all, /product/{id},
// /product/{id}/structure); they are created through the import routes, so
// there is no create/edit form here.

/** Pagination is the backend's: without `pagination` in its response, the footer is hidden. */
async function fetchProducts(params) {
  return fromApiTable(await productsService.getProducts(params), { title: 'Produtos' })
}

const table = useReportTable({ fetch: fetchProducts, filters: PRODUCT_FILTERS })

const enums = { ativo: PRODUCT_ACTIVE }

/** Row the "Ver detalhes" modal shows (a table row: { [colKey]: value }). */
const selected = ref(null)
const viewOpen = ref(false)

/** The selected product's structure (its materials), shown as a table in the modal. */
const structure = useLatestRequest(async (id) =>
  fromApiTable(await productsService.getStructure(id), { title: 'Estrutura' }),
)

/** The modal loads the product; its structure loads alongside, into its own table. */
function loadProductDetails() {
  structure.data = null
  structure.load(selected.value.id)
  return productsService.getProduct(selected.value.id)
}

/**
 * Buttons of the table's "Ações" column; each callback gets the clicked row.
 * Format: { icon, color?, label?, callback: (row) => any, hidden?: (row) => boolean }
 * (see ReportTableCard).
 */
const rowActions = [
  {
    icon: 'mdi-eye-outline',
    label: 'Ver detalhes',
    callback: (row) => {
      selected.value = row
      viewOpen.value = true
    },
  },
]
</script>

<template>
  <div>
    <PageHeader title="Produtos" description="Gerencie o catálogo de produtos em um só lugar." />

    <ReportTableCard
      :page="table.page"
      :filter-values="table.filterValues"
      :filters="PRODUCT_FILTERS"
      :report="table.data"
      :loading="table.loading"
      :enums="enums"
      :row-actions="rowActions"
      items-label="produtos"
      empty-text="Nenhum produto encontrado."
      @update:page="table.changePage"
      @update:filter-values="table.applyFilters"
      @refresh="table.load"
    >
      <template #cell-codigo="{ value }">
        <span class="text-body-2 font-weight-bold">{{ value }}</span>
      </template>
    </ReportTableCard>

    <DetailsDialog
      v-model:open="viewOpen"
      :title="`Produto ${selected?.codigo ?? ''}`"
      :fields="PRODUCT_DETAILS_FIELDS"
      :enums="enums"
      :load="loadProductDetails"
      :max-width="760"
    >
      <div class="mt-6">
        <div v-if="structure.error" class="text-body-2 text-medium-emphasis">
          Não foi possível carregar a estrutura do produto.
        </div>
        <ReportTableCard
          v-else
          :report="structure.data"
          :loading="structure.loading"
          items-label="materiais"
          empty-text="Este produto não possui estrutura cadastrada."
        >
          <template #cell-material_codigo="{ value }">
            <span class="text-body-2 font-weight-bold">{{ value }}</span>
          </template>
        </ReportTableCard>
      </div>
    </DetailsDialog>
  </div>
</template>
