<script setup>
import { computed, ref } from 'vue'
import DistributionCard from '../../components/dashboard/DistributionCard.vue'
import ReportPieChart from '../../components/reports/ReportPieChart.vue'
import ReportTableCard from '../../components/reports/ReportTableCard.vue'
import { MONTHS, MONTH_OPTIONS, YEAR_OPTIONS } from './dashboard.mock'
import { ORDER_STATUS } from '../../constants/orders'

// --- Charts -----------------------------------------------------------------
// TODO: feed each card's ReportPieChart once the backend route exists:
//   month card -> reportsService.getSalesChart(monthRange(selectedYear, selectedMonth))
//   year card  -> reportsService.getSalesChart(yearRange(selectedYear))
// (load them with useLatestRequest so stale responses are ignored)
// TODO: check the response format after integrating with the backend
// (assumed: chart report, see src/utils/reports.js).

const today = new Date()
const selectedMonth = ref(today.getMonth()) // 0-based
const selectedYear = ref(today.getFullYear())

const cards = computed(() => [
  {
    key: 'month',
    title: `MÊS - ${MONTHS[selectedMonth.value]}`,
    model: selectedMonth,
    options: MONTH_OPTIONS,
    selectWidth: 144,
    report: null,
  },
  {
    key: 'year',
    title: `ANO - ${selectedYear.value}`,
    model: selectedYear,
    options: YEAR_OPTIONS,
    selectWidth: 120,
    report: null,
  },
])
</script>

<template>
  <div>
    <div class="mb-10">
      <h1 class="text-h4 font-weight-bold mb-1">Visão Geral</h1>
      <p class="text-body-2 text-medium-emphasis">
        Acompanhe o desempenho financeiro e os pedidos da sua produção em um só lugar.
      </p>
    </div>

    <v-row>
      <v-col v-for="card in cards" :key="card.key" cols="12" md="6">
        <DistributionCard
          v-model="card.model.value"
          :title="card.title"
          subtitle="Distribuição de gastos e vendas"
          :options="card.options"
          :select-width="card.selectWidth"
          :hide-header="!card.report"
        >
          <ReportPieChart :report="card.report" />
        </DistributionCard>
      </v-col>

      <v-col cols="12">
        <!-- TODO: feed `report` from reportsService.getOrdersTable once the backend route exists,
             and check the response format after integrating with the backend (assumed: table report, see src/utils/reports.js). -->
        <ReportTableCard
          :enums="{ status: ORDER_STATUS }"
          items-label="pedidos"
          empty-text="Nenhum pedido encontrado."
        >
          <template #cell-product="{ value }">
            <span class="text-body-2 font-weight-bold">{{ value }}</span>
          </template>
        </ReportTableCard>
      </v-col>
    </v-row>
  </div>
</template>
