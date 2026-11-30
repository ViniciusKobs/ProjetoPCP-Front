<script setup>
import { computed } from 'vue'
import PieChart from '../charts/PieChart.vue'
import ChartLegend from '../charts/ChartLegend.vue'
import { toChartSlices } from '../../utils/reports'

/**
 * Renders a chart report (see src/utils/reports.js for the format) as a pie
 * chart with a legend. The legend title is the report's own `title`.
 *
 * With no `report` and not loading, it shows a "report not implemented" notice.
 */
const props = defineProps({
  report: { type: Object, default: null },
  loading: { type: Boolean, default: false },
  error: { type: Boolean, default: false },
})

const slices = computed(() => toChartSlices(props.report))
</script>

<template>
  <div class="report-pie d-flex align-center justify-center">
    <v-progress-circular v-if="loading && !report" indeterminate color="primary" />

    <span v-else-if="error" class="text-body-2 text-error"
      >Não foi possível carregar os dados.</span
    >

    <!-- Nothing fed to the component: the report for this section isn't implemented yet. -->
    <div v-else-if="!report" class="d-flex flex-column align-center text-center px-4">
      <v-icon size="40" color="medium-emphasis" class="mb-3">mdi-chart-pie-outline</v-icon>
      <span class="text-body-1 font-weight-medium mb-1">Relatório não implementado</span>
      <span class="text-body-2 text-medium-emphasis">
        Ainda não há um relatório configurado para esta seção.
      </span>
    </div>

    <span v-else-if="!slices.length" class="text-body-2 text-medium-emphasis">
      Sem dados para o período.
    </span>

    <!-- While refreshing, keep the previous chart visible (dimmed) instead of a spinner. -->
    <div v-else class="d-flex align-center w-100" :class="{ 'report-pie--refreshing': loading }">
      <div class="report-pie__chart pa-4">
        <PieChart :slices="slices" />
      </div>
      <div class="report-pie__legend pl-4">
        <ChartLegend :title="report.title" :items="slices" />
      </div>
    </div>
  </div>
</template>

<style scoped>
.report-pie {
  min-height: 160px;
}

.report-pie--refreshing {
  opacity: 0.5;
  transition: opacity 0.15s;
}

.report-pie__chart {
  flex: 0 0 30%;
  min-width: 0;
}

.report-pie__legend {
  flex: 1 1 0;
  min-width: 0;
}
</style>
