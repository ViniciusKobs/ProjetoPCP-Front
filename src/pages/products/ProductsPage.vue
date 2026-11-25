<script setup>
import PageHeader from '../../components/layout/PageHeader.vue'
import ReportTableCard from '../../components/reports/ReportTableCard.vue'
import { useReportTable } from '../../composables/useReportTable'
import { productsService } from '../../services/products.service'
import { PRODUCT_FILTERS } from './products.filters'

// ProductsPage — register, edit and list products.
// TODO: top bar buttons in the `actions` slot and the page's modals (FormDialog), following OrdersPage.

// TODO: check the response format after integrating with the backend
// (assumed: table report, see src/utils/reports.js).
const table = useReportTable({ fetch: productsService.getProducts, filters: PRODUCT_FILTERS })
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
      items-label="produtos"
      empty-text="Nenhum produto encontrado."
      @update:page="table.changePage"
      @update:filter-values="table.applyFilters"
      @refresh="table.load"
    />
  </div>
</template>
