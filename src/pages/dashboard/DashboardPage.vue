<script setup>
import PageHeader from '../../components/layout/PageHeader.vue'
import DistributionCard from '../../components/dashboard/DistributionCard.vue'
import ReportPieChart from '../../components/reports/ReportPieChart.vue'
import ReportTableCard from '../../components/reports/ReportTableCard.vue'
import { ORDER_STATUS } from '../../constants/orders'

// The backend has no report routes yet, so the charts and the table are shown
// empty ("Relatório não implementado") as placeholders for future reports.
// Once the routes exist: add a service for them, feed each `report` (format:
// src/utils/reports.js) and give the cards their period selector back.

const charts = [
  { key: 'month', title: 'Mês' },
  { key: 'year', title: 'Ano' },
]
</script>

<template>
  <div>
    <PageHeader
      title="Visão Geral"
      description="Acompanhe o desempenho financeiro e os pedidos da sua produção em um só lugar."
    />

    <v-row>
      <v-col v-for="chart in charts" :key="chart.key" cols="12" md="6">
        <DistributionCard
          :title="chart.title"
          subtitle="Distribuição de gastos e vendas"
          hide-header
        >
          <ReportPieChart />
        </DistributionCard>
      </v-col>

      <v-col cols="12">
        <ReportTableCard
          :enums="{ status: ORDER_STATUS }"
          items-label="pedidos"
          empty-text="Nenhum pedido encontrado."
        />
      </v-col>
    </v-row>
  </div>
</template>
