<script setup>
import { computed, ref } from 'vue'
import ReportFiltersDialog from './ReportFiltersDialog.vue'
import { countActiveFilters } from '../../utils/filters'
import {
  WEEKDAY_LABELS,
  formatLongDate,
  formatMonthYear,
  monthGrid,
  todayApiDate,
} from '../../utils/dates'

/**
 * Card with a month calendar, the calendar counterpart of ReportTableCard. Its
 * top bar works like the table's: on the left, the month navigation (arrows +
 * month name, which acts as the card's title); on the right, the `actions`
 * slot, "Hoje", "Filtros" and the refresh button. Below it, a grid of day
 * cards (Sunday first).
 *
 * - `v-model:month`: the month shown, { year, month } (month 0-based). The
 *   arrows and "Hoje" change it; the page loads that month's data.
 * - Prop `days`: what each day shows, keyed by date (YYYY-MM-DD):
 *     { '2026-11-30': { color?, label?, ...anything else } }
 *   `color` (theme color, e.g. 'success', or a CSS color) tints the day card;
 *   `label` is a short text under the day number. Other keys are free for the
 *   page (e.g. the records of that day) and come back on click.
 * - `@click:day` ({ date, data }): every day card is clickable (also days of
 *   the neighbouring months shown in the first/last week); `data` is the
 *   day's entry in `days`, or null. The page opens its modal from it.
 * - Slot `day` ({ date, day, inMonth, data }): custom content under the day
 *   number, instead of `label`.
 * - Prop `legend`: [{ color, label }] shown under the calendar, to explain the
 *   colors.
 * - Prop `filters` / `v-model:filter-values` / `@refresh`: same as ReportTableCard.
 */
const props = defineProps({
  days: { type: Object, default: () => ({}) },
  loading: { type: Boolean, default: false },
  legend: { type: Array, default: null },
  /** Filter fields for the "Filtros" dialog; null/empty hides the button. */
  filters: { type: Array, default: null },
  /** `@refresh` listener; declared as a prop so the button only shows when there is one. */
  onRefresh: { type: Function, default: null },
})

const emit = defineEmits(['click:day'])

const today = todayApiDate()
const [todayYear, todayMonth] = today.split('-').map(Number)

const month = defineModel('month', {
  type: Object,
  default: () => ({ year: new Date().getFullYear(), month: new Date().getMonth() }),
})
const filterValues = defineModel('filterValues', { type: Object, default: () => ({}) })

const filtersOpen = ref(false)
const hasFilters = computed(() => !!props.filters?.length)
const hasRefresh = computed(() => !!props.onRefresh)
const activeFilters = computed(() => countActiveFilters(filterValues.value))

const monthTitle = computed(() => formatMonthYear(month.value.year, month.value.month))

const cells = computed(() =>
  monthGrid(month.value.year, month.value.month).map((cell) => ({
    ...cell,
    data: props.days?.[cell.date] ?? null,
    isToday: cell.date === today,
  })),
)

/** @param {number} offset - months to move (-1 previous, +1 next) */
function shiftMonth(offset) {
  const date = new Date(month.value.year, month.value.month + offset, 1)
  month.value = { year: date.getFullYear(), month: date.getMonth() }
}

function goToToday() {
  month.value = { year: todayYear, month: todayMonth - 1 }
}

function onDayClick(cell) {
  emit('click:day', { date: cell.date, data: cell.data })
}
</script>

<template>
  <v-card flat border rounded="lg">
    <!-- Top bar: month navigation on the left (the month name is the card's title), buttons on the right. -->
    <div class="d-flex flex-wrap align-center justify-space-between ga-4 pa-4">
      <div class="d-flex align-center ga-2">
        <v-btn
          icon="mdi-chevron-left"
          variant="outlined"
          rounded="lg"
          class="report-calendar__outlined-btn report-calendar__icon-btn"
          aria-label="Mês anterior"
          @click="shiftMonth(-1)"
        />
        <v-btn
          icon="mdi-chevron-right"
          variant="outlined"
          rounded="lg"
          class="report-calendar__outlined-btn report-calendar__icon-btn"
          aria-label="Próximo mês"
          @click="shiftMonth(1)"
        />
        <span class="text-subtitle-1 font-weight-bold text-uppercase ml-2">{{ monthTitle }}</span>
        <v-progress-circular v-if="loading" indeterminate size="18" width="2" color="primary" />
      </div>

      <div class="d-flex flex-wrap align-center ga-2">
        <slot name="actions" />

        <!-- Always enabled: on the current month it just does nothing. -->
        <v-btn
          variant="outlined"
          rounded="lg"
          class="text-none report-calendar__outlined-btn"
          prepend-icon="mdi-calendar-today"
          @click="goToToday"
        >
          Hoje
        </v-btn>

        <v-btn
          v-if="hasFilters"
          variant="outlined"
          rounded="lg"
          class="text-none report-calendar__outlined-btn"
          prepend-icon="mdi-filter-variant"
          @click="filtersOpen = true"
        >
          Filtros
          <v-chip
            v-if="activeFilters"
            size="x-small"
            color="primary"
            variant="flat"
            class="ml-2 font-weight-bold"
          >
            {{ activeFilters }}
          </v-chip>
        </v-btn>

        <v-btn
          v-if="hasRefresh"
          icon="mdi-refresh"
          variant="outlined"
          rounded="lg"
          class="report-calendar__outlined-btn report-calendar__icon-btn"
          aria-label="Atualizar"
          :disabled="loading"
          @click="onRefresh()"
        />
      </div>
    </div>

    <ReportFiltersDialog
      v-if="hasFilters"
      v-model:open="filtersOpen"
      v-model:values="filterValues"
      :fields="filters"
    />

    <div class="px-4 pb-4">
      <div class="report-calendar__grid" :class="{ 'report-calendar__grid--loading': loading }">
        <div
          v-for="weekday in WEEKDAY_LABELS"
          :key="weekday"
          class="report-calendar__weekday text-caption text-medium-emphasis text-center"
        >
          {{ weekday }}
        </div>

        <v-card
          v-for="cell in cells"
          :key="cell.date"
          :color="cell.data?.color"
          :variant="cell.data?.color ? 'tonal' : 'outlined'"
          rounded="lg"
          class="report-calendar__day pa-2"
          :class="{ 'report-calendar__day--outside': !cell.inMonth }"
          :aria-label="formatLongDate(cell.date)"
          @click="onDayClick(cell)"
        >
          <span
            class="report-calendar__day-number text-body-2 font-weight-medium"
            :class="{ 'report-calendar__day-number--today': cell.isToday }"
          >
            {{ cell.day }}
          </span>

          <div class="report-calendar__day-content d-none d-sm-block mt-1">
            <slot name="day" v-bind="cell">
              <span
                v-if="cell.data?.label"
                class="text-caption font-weight-medium d-block text-truncate"
              >
                {{ cell.data.label }}
              </span>
            </slot>
          </div>
        </v-card>
      </div>

      <div v-if="legend?.length" class="d-flex flex-wrap ga-4 mt-4">
        <div v-for="item in legend" :key="item.label" class="d-flex align-center ga-2">
          <v-sheet :color="item.color" rounded="sm" class="report-calendar__legend-swatch" />
          <span class="text-caption text-medium-emphasis">{{ item.label }}</span>
        </div>
      </div>
    </div>
  </v-card>
</template>

<style scoped>
.report-calendar__grid {
  display: grid;
  grid-template-columns: repeat(7, minmax(0, 1fr));
  gap: 6px;
}

.report-calendar__grid--loading .report-calendar__day {
  opacity: 0.5;
  transition: opacity 0.15s;
}

.report-calendar__weekday {
  padding-block: 4px;
  font-weight: 500;
}

.report-calendar__day {
  min-height: 88px;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
}

/* Empty days get the theme border instead of the darker outlined-variant one. */
.report-calendar__day.v-card--variant-outlined {
  border-color: rgba(var(--v-border-color), var(--v-border-opacity));
}

.report-calendar__day--outside {
  opacity: 0.45;
}

.report-calendar__day-number {
  min-width: 26px;
  height: 26px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
}

.report-calendar__day-number--today {
  background-color: rgb(var(--v-theme-primary));
  color: rgb(var(--v-theme-on-primary));
}

.report-calendar__day-content {
  width: 100%;
  min-width: 0;
}

.report-calendar__legend-swatch {
  width: 12px;
  height: 12px;
}

.report-calendar__outlined-btn {
  border-color: rgba(var(--v-border-color), var(--v-border-opacity));
}

/* Same height as the text buttons beside it (icon buttons are taller by default). */
.report-calendar__icon-btn {
  width: var(--v-btn-height) !important;
  height: var(--v-btn-height) !important;
}

@media (max-width: 599px) {
  .report-calendar__grid {
    gap: 4px;
  }

  .report-calendar__day {
    min-height: 48px;
    align-items: center;
    padding: 4px !important;
  }
}
</style>
