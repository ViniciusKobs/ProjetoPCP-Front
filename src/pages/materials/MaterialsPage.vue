<script setup>
import PageHeader from '../../components/layout/PageHeader.vue'
import ReportTableCard from '../../components/reports/ReportTableCard.vue'
import { useReportTable } from '../../composables/useReportTable'
import { materialsService } from '../../services/materials.service'
import { MATERIAL_FILTERS } from './materials.filters'

// MaterialsPage — manage materials and stock levels.
// TODO: top bar buttons in the `actions` slot and the page's modals (FormDialog), following OrdersPage.

// TODO: check the response format after integrating with the backend
// (assumed: table report, see src/utils/reports.js).
const table = useReportTable({ fetch: materialsService.getMaterials, filters: MATERIAL_FILTERS })
</script>

<template>
  <div>
    <PageHeader title="Materiais e Estoque" description="Controle os materiais e o estoque em um só lugar." />

    <ReportTableCard
      :page="table.page"
      :filter-values="table.filterValues"
      :filters="MATERIAL_FILTERS"
      :report="table.data"
      :loading="table.loading"
      items-label="materiais"
      empty-text="Nenhum material encontrado."
      @update:page="table.changePage"
      @update:filter-values="table.applyFilters"
      @refresh="table.load"
    />
  </div>
</template>
