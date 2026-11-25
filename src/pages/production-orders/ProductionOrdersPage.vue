<script setup>
import PageHeader from '../../components/layout/PageHeader.vue'
import ReportTableCard from '../../components/reports/ReportTableCard.vue'
import { useReportTable } from '../../composables/useReportTable'
import { productionOrdersService } from '../../services/production-orders.service'
import { PRODUCTION_ORDER_FILTERS } from './production-orders.filters'

// ProductionOrdersPage — create and track production orders.
// TODO: top bar buttons in the `actions` slot and the page's modals (FormDialog), following OrdersPage.

// TODO: check the response format after integrating with the backend
// (assumed: table report, see src/utils/reports.js).
const table = useReportTable({ fetch: productionOrdersService.getProductionOrders, filters: PRODUCTION_ORDER_FILTERS })
</script>

<template>
  <div>
    <PageHeader title="Ordens de Produção" description="Acompanhe as ordens de produção em um só lugar." />

    <ReportTableCard
      :page="table.page"
      :filter-values="table.filterValues"
      :filters="PRODUCTION_ORDER_FILTERS"
      :report="table.data"
      :loading="table.loading"
      items-label="ordens de produção"
      empty-text="Nenhuma ordem de produção encontrada."
      @update:page="table.changePage"
      @update:filter-values="table.applyFilters"
      @refresh="table.load"
    />
  </div>
</template>
