<script setup>
import { formatReportValue } from '../../utils/reports'

/**
 * Read-only label/value grid for one record. Used by DetailsDialog, and in its
 * slot for extra sections (e.g. a material's stock).
 *
 * - Prop `fields`: [{ key, label, type?, cols? }]. `type` is a report column
 *   type (see src/utils/reports.js) and formats the value the same way the
 *   tables do; 'enum' values are shown as chips using `enums`. `cols` is the
 *   width on md+ screens (12 = full row, default 6).
 * - Prop `enums`: same format as ReportTableCard's, per field key.
 */
const props = defineProps({
  fields: { type: Array, required: true },
  record: { type: Object, required: true },
  enums: { type: Object, default: () => ({}) },
})

function enumOption(field, value) {
  return props.enums[field.key]?.[value] ?? { label: String(value ?? '—'), color: 'grey' }
}
</script>

<template>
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
</template>
