<script setup>
import { computed, ref, watch } from 'vue'
import DistributionCard from '../../components/dashboard/DistributionCard.vue'
import PieChart from '../../components/charts/PieChart.vue'
import ChartLegend from '../../components/charts/ChartLegend.vue'
import ReportTableCard from '../../components/reports/ReportTableCard.vue'
import { useLatestRequest } from '../../composables/useLatestRequest'
import { reportsService } from '../../services/reports.service'
import { monthRange, yearRange } from '../../utils/dates'
import { toChartSlices } from '../../utils/reports'
import {
  MONTHS,
  MONTH_OPTIONS,
  YEAR_OPTIONS,
  ORDER_STATUS,
  ORDER_STATUS_FILTERS,
  ORDERS_PAGE_SIZE,
  ALL_STATUSES,
} from './dashboard.mock'

// --- Charts -----------------------------------------------------------------

const today = new Date()
const selectedMonth = ref(today.getMonth()) // 0-based
const selectedYear = ref(today.getFullYear())

const monthChart = useLatestRequest(reportsService.getSalesChart)
const yearChart = useLatestRequest(reportsService.getSalesChart)

// Month card depends on both dropdowns; year card only on the year dropdown.
// `immediate` fires both requests when the page loads.
watch(
  [selectedMonth, selectedYear],
  ([month, year]) => monthChart.load(monthRange(year, month)),
  { immediate: true },
)
watch(selectedYear, (year) => yearChart.load(yearRange(year)), { immediate: true })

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

// --- Orders table -----------------------------------------------------------

const orders = useLatestRequest(reportsService.getOrdersTable)
const ordersPage = ref(1)
const ordersStatus = ref(ALL_STATUSES)

function loadOrders() {
  const status = ordersStatus.value
  orders.load({
    page: ordersPage.value,
    limit: ORDERS_PAGE_SIZE,
    ...(status !== ALL_STATUSES && { status }),
  })
}

watch(ordersPage, loadOrders, { immediate: true })

// A new filter starts again from the first page (the page watcher then loads).
watch(ordersStatus, () => {
  if (ordersPage.value !== 1) ordersPage.value = 1
  else loadOrders()
})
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

      <v-col cols="12">
        <ReportTableCard
          v-model:page="ordersPage"
          :report="orders.data"
          :loading="orders.loading"
          :enums="{ status: ORDER_STATUS }"
          fallback-title="Pedidos"
          items-label="pedidos"
          empty-text="Nenhum pedido encontrado."
        >
          <template #actions>
            <div class="d-flex align-center ga-3">
              <span class="text-body-2 text-medium-emphasis">Filtrar por:</span>
              <v-select
                v-model="ordersStatus"
                :items="ORDER_STATUS_FILTERS"
                variant="outlined"
                density="compact"
                hide-details
                class="orders-filter"
              >
                <!-- Vuetify 4: `item` is the original option object ({ title, value, color }). -->
                <template #selection="{ item }">
                  <span v-if="item.color" class="status-dot mr-2" :class="`bg-${item.color}`" />
                  {{ item.title }}
                </template>
                <template #item="{ item, props }">
                  <v-list-item v-bind="props" :title="undefined">
                    <div class="d-flex align-center">
                      <span v-if="item.color" class="status-dot mr-2" :class="`bg-${item.color}`" />
                      {{ item.title }}
                    </div>
                  </v-list-item>
                </template>
              </v-select>
            </div>
          </template>

          <template #cell-product="{ value }">
            <span class="text-body-2 font-weight-bold">{{ value }}</span>
          </template>
        </ReportTableCard>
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

.orders-filter {
  width: 180px;
  flex: 0 0 auto;
}

.status-dot {
  display: inline-block;
  width: 6px;
  height: 6px;
  border-radius: 50%;
  flex-shrink: 0;
}
</style>
