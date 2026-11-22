<script setup>
import { computed } from 'vue'
import { formatReportValue, rowIdKey, toTableRows, visibleColumns } from '../../utils/reports'

/**
 * Card that renders a table report (see src/utils/reports.js for the format):
 * title + total, a slot for filters, the table and a pagination footer.
 *
 * Cells are rendered by column type. To customize one column, use the slot
 * `cell-<colKey>` ({ value, row, column }).
 *
 * With no `report` and not loading, it shows a "report not implemented" notice.
 */
const slots = defineSlots()

const props = defineProps({
  report: { type: Object, default: null },
  loading: { type: Boolean, default: false },
  /** Item name for the footer, e.g. 'pedidos' -> "Exibindo 1–10 de 23 pedidos". */
  itemsLabel: { type: String, default: 'registros' },
  /**
   * Labels/colors for 'enum' columns, per column key:
   * { status: { 0: { label: 'Não iniciado', color: 'error' }, ... } }
   */
  enums: { type: Object, default: () => ({}) },
  emptyText: { type: String, default: 'Nenhum registro encontrado.' },
})

const page = defineModel('page', { type: Number, default: 1 })

const columns = computed(() => visibleColumns(props.report))
const rows = computed(() => toTableRows(props.report))
const idKey = computed(() => rowIdKey(props.report))
/** Always the report's own title; there is none until a report arrives. */
const title = computed(() => props.report?.title ?? '')

const pagination = computed(() => {
  const { total = 0, page: current = 1, limit = rows.value.length || 1 } = props.report?.pagination ?? {}
  const totalPages = Math.max(1, Math.ceil(total / limit))
  const from = total ? (current - 1) * limit + 1 : 0
  const to = Math.min(current * limit, total)
  return { total, current, totalPages, from, to }
})

function enumOption(column, value) {
  return props.enums[column.key]?.[value] ?? { label: String(value ?? '—'), color: 'grey' }
}

function cellAlign(column) {
  return column.type === 'enum' ? 'text-center' : 'text-start'
}
</script>

<template>
  <v-card flat border rounded="lg">
    <div
      v-if="title || slots.actions"
      class="d-flex flex-wrap align-center justify-space-between ga-4 pa-4"
    >
      <div class="d-flex align-center ga-3">
        <span class="text-subtitle-1 font-weight-bold text-uppercase">{{ title }}</span>
        <v-chip v-if="report" label size="small" variant="tonal" class="font-weight-medium">
          {{ pagination.total }}
        </v-chip>
      </div>
      <slot name="actions" />
    </div>

    <!-- Nothing fed to the component: the report for this section isn't implemented yet. -->
    <div v-if="!report && !loading" class="d-flex flex-column align-center text-center px-4 py-10">
      <v-icon size="40" color="medium-emphasis" class="mb-3">mdi-file-chart-outline</v-icon>
      <span class="text-body-1 font-weight-medium mb-1">Relatório não implementado</span>
      <span class="text-body-2 text-medium-emphasis">
        Ainda não há um relatório configurado para esta seção.
      </span>
    </div>

    <template v-else>
      <div class="report-table__wrapper">
        <v-progress-linear v-if="loading" indeterminate color="primary" height="2" absolute />

        <v-table class="report-table" :class="{ 'report-table--loading': loading }">
          <thead>
            <tr>
              <th
                v-for="column in columns"
                :key="column.key"
                class="text-caption text-medium-emphasis"
                :class="cellAlign(column)"
              >
                {{ column.label }}
              </th>
            </tr>
          </thead>

          <tbody>
            <tr v-for="(row, index) in rows" :key="idKey ? row[idKey] : index">
              <td v-for="column in columns" :key="column.key" :class="cellAlign(column)">
                <slot :name="`cell-${column.key}`" :value="row[column.key]" :row="row" :column="column">
                  <div v-if="column.type === 'list'" class="d-flex flex-column py-2 text-caption text-medium-emphasis">
                    <span v-for="(item, i) in row[column.key] ?? []" :key="i">{{ item }}</span>
                  </div>

                  <v-chip
                    v-else-if="column.type === 'enum'"
                    label
                    size="small"
                    variant="tonal"
                    :color="enumOption(column, row[column.key]).color"
                    class="font-weight-medium"
                  >
                    <span class="report-table__dot mr-2" />
                    {{ enumOption(column, row[column.key]).label }}
                  </v-chip>

                  <span v-else class="text-body-2">
                    {{ formatReportValue(row[column.key], column.type) }}
                  </span>
                </slot>
              </td>
            </tr>

            <tr v-if="report && !rows.length">
              <td :colspan="columns.length || 1" class="text-center text-body-2 text-medium-emphasis py-8">
                {{ emptyText }}
              </td>
            </tr>
          </tbody>
        </v-table>
      </div>

      <v-divider />

      <div class="d-flex flex-wrap align-center justify-space-between ga-4 px-4 py-3">
        <span class="text-caption text-medium-emphasis">
          Exibindo {{ pagination.from }}–{{ pagination.to }} de {{ pagination.total }} {{ itemsLabel }}
        </span>

        <div class="d-flex align-center ga-2">
          <span class="text-caption text-medium-emphasis mr-2">
            Página {{ pagination.current }} de {{ pagination.totalPages }}
          </span>
          <v-btn
            icon="mdi-chevron-left"
            size="small"
            variant="outlined"
            rounded="lg"
            density="comfortable"
            class="report-table__page-btn"
            aria-label="Página anterior"
            :disabled="loading || pagination.current <= 1"
            @click="page = pagination.current - 1"
          />
          <v-btn
            icon="mdi-chevron-right"
            size="small"
            variant="outlined"
            rounded="lg"
            density="comfortable"
            class="report-table__page-btn"
            aria-label="Próxima página"
            :disabled="loading || pagination.current >= pagination.totalPages"
            @click="page = pagination.current + 1"
          />
        </div>
      </div>
    </template>
  </v-card>
</template>

<style scoped>
.report-table__wrapper {
  position: relative;
}

.report-table :deep(thead th) {
  background-color: rgb(var(--v-theme-background));
  font-weight: 500 !important;
}

.report-table :deep(td),
.report-table :deep(th) {
  padding-inline: 16px !important;
}

.report-table--loading tbody {
  opacity: 0.5;
  transition: opacity 0.15s;
}

.report-table__dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background-color: currentColor;
}

.report-table__page-btn {
  border-color: rgba(var(--v-border-color), var(--v-border-opacity));
}
</style>
