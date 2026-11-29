<script setup>
import { ref, watch } from 'vue'
import { formatReportValue } from '../../utils/reports'

/**
 * Read-only modal that shows one record as a label/value grid.
 * Each page places its own instance and opens it with `v-model:open`, e.g. from
 * a table row action.
 *
 * Each time it opens it calls `load()` and shows the fields of the object it
 * resolves to. If it rejects, the modal closes (the api interceptor already
 * shows the error toast).
 *
 * - Prop `fields`: [{ key, label, type?, cols? }]. `type` is a report column
 *   type (see src/utils/reports.js) and formats the value the same way the
 *   tables do; 'enum' values are shown as chips using `enums`. `cols` is the
 *   width on md+ screens (12 = full row, default 6).
 * - Prop `enums`: same format as ReportTableCard's, per field key.
 * - Default slot ({ record }): extra content below the fields (e.g. a related
 *   table), shown once the record has loaded.
 *
 * @example
 * <DetailsDialog
 *   v-model:open="viewOpen"
 *   title="Pedido"
 *   :fields="ORDER_DETAILS_FIELDS"
 *   :enums="enums"
 *   :load="() => ordersService.getOrder(selected.id)"
 * />
 */
const props = defineProps({
  fields: { type: Array, required: true },
  title: { type: String, required: true },
  /** async () => object — e.g. a service call for the record. */
  load: { type: Function, required: true },
  enums: { type: Object, default: () => ({}) },
  maxWidth: { type: [Number, String], default: 560 },
})

const open = defineModel('open', { type: Boolean, default: false })

const record = ref(null)
const loading = ref(false)

watch(open, async (isOpen) => {
  if (!isOpen) return
  record.value = null
  loading.value = true
  try {
    record.value = await props.load()
  } catch {
    open.value = false
  } finally {
    loading.value = false
  }
})

function enumOption(field, value) {
  return props.enums[field.key]?.[value] ?? { label: String(value ?? '—'), color: 'grey' }
}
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
        <div v-if="loading" class="d-flex justify-center py-8">
          <v-progress-circular indeterminate color="primary" />
        </div>

        <template v-else-if="record">
          <v-row dense>
            <v-col v-for="field in fields" :key="field.key" cols="12" :md="field.cols ?? 6">
              <div class="text-caption text-medium-emphasis mb-1">{{ field.label }}</div>
              <v-chip
                v-if="field.type === 'enum'"
                label
                size="small"
                variant="tonal"
                :color="enumOption(field, record[field.key]).color"
                class="font-weight-medium"
              >
                {{ enumOption(field, record[field.key]).label }}
              </v-chip>
              <div v-else class="text-body-2">{{ formatReportValue(record[field.key], field.type) }}</div>
            </v-col>
          </v-row>

          <slot :record="record" />
        </template>
      </v-card-text>
    </v-card>
  </v-dialog>
</template>
