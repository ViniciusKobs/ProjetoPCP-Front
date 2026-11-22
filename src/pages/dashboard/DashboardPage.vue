<script setup>
import { computed, reactive, ref, watch } from 'vue'
import DistributionCard from '../../components/dashboard/DistributionCard.vue'
import PieChart from '../../components/charts/PieChart.vue'
import ChartLegend from '../../components/charts/ChartLegend.vue'
import { reportsService } from '../../services/reports.service'
import { monthRange, yearRange } from '../../utils/dates'
import { toChartSlices } from '../../utils/reports'
import { MONTHS, MONTH_OPTIONS, YEAR_OPTIONS } from './dashboard.mock'

const today = new Date()
const selectedMonth = ref(today.getMonth()) // 0-based
const selectedYear = ref(today.getFullYear())

const monthChart = createChartState()
const yearChart = createChartState()

function createChartState() {
  return reactive({ data: null, loading: false, error: false, requestId: 0 })
}

/**
 * Fetch one chart's data. Each call bumps `requestId`, so if the user changes
 * the filter again before a response arrives, the stale response is ignored.
 */
async function loadChart(chart, range) {
  const requestId = ++chart.requestId
  chart.loading = true
  chart.error = false
  try {
    const data = await reportsService.getSalesChart(range)
    if (requestId === chart.requestId) chart.data = data
  } catch {
    // The api interceptor already shows a toast with the error.
    if (requestId === chart.requestId) chart.error = true
  } finally {
    if (requestId === chart.requestId) chart.loading = false
  }
}

// Month card depends on both dropdowns; year card only on the year dropdown.
// `immediate` fires both requests when the page loads.
watch(
  [selectedMonth, selectedYear],
  ([month, year]) => loadChart(monthChart, monthRange(year, month)),
  { immediate: true },
)
watch(selectedYear, (year) => loadChart(yearChart, yearRange(year)), { immediate: true })

const cards = computed(() => [
  {
    key: 'month',
    title: `MÊS - ${MONTHS[selectedMonth.value]}`,
    model: selectedMonth,
    options: MONTH_OPTIONS,
    selectWidth: 144,
    chart: monthChart,
    slices: toChartSlices(monthChart.data),
  },
  {
    key: 'year',
    title: `ANO - ${selectedYear.value}`,
    model: selectedYear,
    options: YEAR_OPTIONS,
    selectWidth: 120,
    chart: yearChart,
    slices: toChartSlices(yearChart.data),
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
        >
          <div class="chart-body d-flex align-center justify-center">
            <v-progress-circular v-if="card.chart.loading && !card.slices.length" indeterminate color="primary" />
            <span v-else-if="card.chart.error" class="text-body-2 text-error">
              Não foi possível carregar os dados.
            </span>
            <span v-else-if="!card.slices.length" class="text-body-2 text-medium-emphasis">
              Sem dados para o período.
            </span>
            <div
              v-else
              class="d-flex align-center w-100"
              :class="{ 'chart-body--refreshing': card.chart.loading }"
            >
              <div class="chart-pie pa-4">
                <PieChart :slices="card.slices" />
              </div>
              <div class="chart-legend pl-4">
                <ChartLegend :title="card.chart.data.title" :items="card.slices" />
              </div>
            </div>
          </div>
        </DistributionCard>
      </v-col>
    </v-row>
  </div>
</template>

<style scoped>
.chart-body {
  min-height: 160px;
}

/* Keep the previous chart visible (dimmed) while new data loads, instead of
   swapping it for a spinner on every dropdown change. */
.chart-body--refreshing {
  opacity: 0.5;
  transition: opacity 0.15s;
}

.chart-pie {
  flex: 0 0 30%;
  min-width: 0;
}

.chart-legend {
  flex: 1 1 0;
  min-width: 0;
}
</style>
