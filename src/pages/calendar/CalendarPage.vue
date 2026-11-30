<script setup>
import { computed, onMounted, ref } from 'vue'
import PageHeader from '../../components/layout/PageHeader.vue'
import ReportCalendarCard from '../../components/reports/ReportCalendarCard.vue'
import CalendarDayDialog from '../../components/dialogs/CalendarDayDialog.vue'
import { ORDER_STATUS } from '../../constants/orders'
import { PRODUCTION_ORDER_STATUS } from '../../constants/production-orders'
import { ordersService } from '../../services/orders.service'
import { productionOrdersService } from '../../services/production-orders.service'
import { apiTableRows } from '../../utils/reports'
import { DATE_TYPES, buildCalendarDays, countLabel } from './calendar.dates'

// CalendarPage — the important dates of orders and production orders on a
// month calendar: order deadlines, expected start/finish of production orders
// and their completion. Both lists are loaded once (the backend returns every
// record, so changing months needs no request); "Tipos de data" picks which
// dates are painted, and clicking a day lists what happens on it.

const month = ref({ year: new Date().getFullYear(), month: new Date().getMonth() })

/** Plain rows of GET /order/all and GET /production-order/all. */
const records = ref({ order: [], production: [] })
const loading = ref(false)

async function load() {
  loading.value = true
  try {
    const [orders, productionOrders] = await Promise.all([
      ordersService.getOrders(),
      productionOrdersService.getProductionOrders(),
    ])
    records.value = { order: apiTableRows(orders), production: apiTableRows(productionOrders) }
  } catch {
    // The error toast is shown by the api interceptor; the previous data stays.
  } finally {
    loading.value = false
  }
}

onMounted(load)

const TYPE_OPTIONS = DATE_TYPES.map(({ key, label }) => ({ title: label, value: key }))
/** DATE_TYPES keys painted on the calendar; all of them by default. */
const selectedTypes = ref(DATE_TYPES.map((type) => type.key))

const days = computed(() => buildCalendarDays(records.value, selectedTypes.value))
const legend = computed(() => DATE_TYPES.filter((type) => selectedTypes.value.includes(type.key)))

/** Day clicked: { date, data }. */
const selectedDay = ref({ date: null, data: null })
const dayOpen = ref(false)

function openDay(day) {
  selectedDay.value = day
  dayOpen.value = true
}

/**
 * The day's events grouped by date type, in DATE_TYPES order. Matched by `key`:
 * inside the reactive `selectedDay`, `event.type` is a proxy, never === the
 * DATE_TYPES object.
 */
const dayGroups = computed(() => {
  const events = selectedDay.value.data?.events ?? []
  return DATE_TYPES.map((type) => ({
    type,
    events: events.filter((event) => event.type.key === type.key),
  })).filter((group) => group.events.length)
})

const STATUS_BY_SOURCE = { order: ORDER_STATUS, production: PRODUCTION_ORDER_STATUS }

function statusOption(event) {
  const status = event.record.status
  return STATUS_BY_SOURCE[event.source][status] ?? { label: status ?? '—', color: 'grey' }
}

/** Second line of an event: product, quantity and (for OPs) the order it serves. */
function eventDetails({ source, record }) {
  if (source === 'order') {
    return `Produto ${record.produto_codigo} · ${record.quantidade} un.`
  }
  const order = record.pedido_numero ? ` · Pedido ${record.pedido_numero}` : ''
  return `Produto ${record.produto_codigo} · ${record.quantidade_planejada} un.${order}`
}
</script>

<template>
  <div>
    <PageHeader
      title="Calendário"
      description="Acompanhe as entregas de pedidos e as datas das ordens de produção."
    />

    <ReportCalendarCard
      v-model:month="month"
      :days="days"
      :loading="loading"
      :legend="legend"
      @click:day="openDay"
      @refresh="load"
    >
      <template #actions>
        <v-select
          v-model="selectedTypes"
          :items="TYPE_OPTIONS"
          multiple
          variant="outlined"
          density="compact"
          rounded="lg"
          hide-details
          prepend-inner-icon="mdi-calendar-filter-outline"
          placeholder="Tipos de data"
          aria-label="Tipos de data"
          class="calendar__types"
        >
          <!-- One summary instead of a chip per type, to keep the bar short. -->
          <template #selection="{ item, index }">
            <span v-if="index === 0" class="text-body-2 text-truncate">
              <template v-if="selectedTypes.length === DATE_TYPES.length">Todas as datas</template>
              <template v-else-if="selectedTypes.length === 1">{{ item.title }}</template>
              <template v-else>{{ selectedTypes.length }} tipos de data</template>
            </span>
          </template>
        </v-select>
      </template>

      <template #day="{ data }">
        <div v-if="data" class="d-flex flex-column ga-1">
          <div
            v-for="{ type, count } in data.counts"
            :key="type.key"
            class="d-flex align-center ga-1 text-caption font-weight-medium"
          >
            <v-icon :color="type.color" size="8" class="flex-shrink-0">mdi-circle</v-icon>
            <span class="text-truncate">{{ countLabel(type, count) }}</span>
          </div>
        </div>
      </template>
    </ReportCalendarCard>

    <CalendarDayDialog
      v-model:open="dayOpen"
      :date="selectedDay.date"
      :data="selectedDay.data"
      empty-text="Nenhuma data importante neste dia."
    >
      <div class="d-flex flex-column ga-5">
        <section v-for="group in dayGroups" :key="group.type.key">
          <div class="d-flex align-center ga-2 mb-2">
            <v-icon :color="group.type.color" size="10">mdi-circle</v-icon>
            <span class="text-subtitle-2 font-weight-bold">{{ group.type.label }}</span>
          </div>

          <v-sheet
            v-for="event in group.events"
            :key="event.record.id"
            border
            rounded="lg"
            class="d-flex align-center justify-space-between ga-3 pa-3 mb-2"
          >
            <div class="min-w-0">
              <div class="text-body-2 font-weight-bold">{{ event.record.numero }}</div>
              <div class="text-caption text-medium-emphasis text-truncate">
                {{ eventDetails(event) }}
              </div>
            </div>
            <v-chip
              label
              size="small"
              variant="tonal"
              :color="statusOption(event).color"
              class="flex-shrink-0"
            >
              {{ statusOption(event).label }}
            </v-chip>
          </v-sheet>
        </section>
      </div>
    </CalendarDayDialog>
  </div>
</template>

<style scoped>
.calendar__types {
  width: 230px;
  flex: 0 0 auto;
}

/* Same height as the buttons beside it (compact fields are 40px, buttons 36px). */
.calendar__types :deep(.v-field__input) {
  min-height: 36px;
  padding-top: 0;
  padding-bottom: 0;
}

.min-w-0 {
  min-width: 0;
}
</style>
