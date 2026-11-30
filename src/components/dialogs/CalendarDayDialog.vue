<script setup>
import { computed } from 'vue'
import { formatLongDate } from '../../utils/dates'

/**
 * Modal for one calendar day, opened by the page from ReportCalendarCard's
 * `@click:day`. The title is the long date ("Segunda-feira, 30 de novembro de
 * 2026"); the day's content goes in the default slot ({ date, data }). With no
 * `data`, it shows `emptyText` instead.
 *
 * @example
 * <CalendarDayDialog v-model:open="dayOpen" :date="selectedDay.date" :data="selectedDay.data">
 *   <template #default="{ data }">...</template>
 * </CalendarDayDialog>
 */
const props = defineProps({
  /** YYYY-MM-DD */
  date: { type: String, default: null },
  /** The day's entry in the calendar's `days`, or null. */
  data: { type: Object, default: null },
  emptyText: { type: String, default: 'Nada registrado para este dia.' },
  maxWidth: { type: [Number, String], default: 560 },
})

const open = defineModel('open', { type: Boolean, default: false })

const title = computed(() => formatLongDate(props.date))
</script>

<template>
  <v-dialog v-model="open" :max-width="maxWidth" scrollable>
    <v-card rounded="lg">
      <!-- Long titles wrap instead of pushing the close button out of the card. -->
      <v-card-title class="d-flex align-center justify-space-between ga-2 pa-4">
        <span class="text-subtitle-1 font-weight-bold text-wrap">{{ title }}</span>
        <v-btn
          icon="mdi-close"
          variant="text"
          size="small"
          class="flex-shrink-0"
          aria-label="Fechar"
          @click="open = false"
        />
      </v-card-title>

      <v-divider />

      <v-card-text class="pa-4">
        <slot v-if="data" :date="date" :data="data" />

        <div v-else class="d-flex flex-column align-center text-center py-6">
          <v-icon size="36" color="medium-emphasis" class="mb-2">mdi-calendar-blank-outline</v-icon>
          <span class="text-body-2 text-medium-emphasis">{{ emptyText }}</span>
        </div>
      </v-card-text>
    </v-card>
  </v-dialog>
</template>
