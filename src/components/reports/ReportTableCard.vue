<script setup>
import { computed, ref } from 'vue'
import ReportFiltersDialog from './ReportFiltersDialog.vue'
import { formatReportValue, rowIdKey, toTableRows, visibleColumns } from '../../utils/reports'
import { countActiveFilters } from '../../utils/filters'
import { nextOrderBy, parseOrderBy } from '../../utils/ordering'

/**
 * Card that renders a table report (see src/utils/reports.js for the format):
 * title + total, the table's own actions, a "Filtros" button, the table and a
 * pagination footer (only when the report has `pagination`).
 *
 * - Slot `actions`: table-specific buttons (e.g. "+ Novo pedido"), shown to the
 *   left of "Filtros".
 * - `@refresh`: when listened to, a refresh button shows to the right of
 *   "Filtros"; clicking it emits `refresh` so the page reloads the data.
 * - Prop `filters`: filter config (see src/utils/filters.js). Without it, the
 *   "Filtros" button is hidden. Applied values come out through
 *   `v-model:filter-values`.
 *
 * - Prop `rowActions`: small icon buttons in an "Ações" column at the end of
 *   each row (the column is hidden without them). Each action:
 *     { icon, color?, label?, callback: (row) => any, hidden?: (row) => boolean }
 *   `callback` gets the clicked row as { [colKey]: value } (hidden columns
 *   included, e.g. the uuid). If it returns a promise (e.g. a delete request),
 *   that button shows a spinner until it settles. `label` is the tooltip.
 *
 * - Prop `sortable`: column headers become clickable to order the table by
 *   that column, one at a time; each click cycles asc -> desc -> none. The
 *   value comes out through `v-model:order-by` ('colKey', '-colKey' or null,
 *   see src/utils/ordering.js); the page reloads the data with it.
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
  /** Filter fields for the "Filtros" dialog; null/empty hides the button. */
  filters: { type: Array, default: null },
  /** `@refresh` listener; declared as a prop so the button only shows when there is one. */
  onRefresh: { type: Function, default: null },
  /** Buttons of the "Ações" column (see above); null/empty hides the column. */
  rowActions: { type: Array, default: null },
  /** Clickable headers that set `v-model:order-by` (see above). */
  sortable: { type: Boolean, default: false },
})

const page = defineModel('page', { type: Number, default: 1 })
const filterValues = defineModel('filterValues', { type: Object, default: () => ({}) })
const orderBy = defineModel('orderBy', { type: String, default: null })

const currentOrder = computed(() => parseOrderBy(orderBy.value))

function toggleOrder(column) {
  if (!props.sortable || props.loading) return
  orderBy.value = nextOrderBy(orderBy.value, column.key)
}

/** Direction the column is ordered by, or null. */
function columnOrder(column) {
  return currentOrder.value?.key === column.key ? currentOrder.value.direction : null
}

function ariaSort(column) {
  if (!props.sortable) return undefined
  return { asc: 'ascending', desc: 'descending' }[columnOrder(column)] ?? 'none'
}

const filtersOpen = ref(false)
const hasFilters = computed(() => !!props.filters?.length)
const hasRefresh = computed(() => !!props.onRefresh)
const activeFilters = computed(() => countActiveFilters(filterValues.value))

const columns = computed(() => visibleColumns(props.report))
const rows = computed(() => toTableRows(props.report))
const idKey = computed(() => rowIdKey(props.report))
/** Always the report's own title; there is none until a report arrives. */
const title = computed(() => props.report?.title ?? '')

/** null when the report has no `pagination`: the footer is hidden and nothing is paginated here. */
const pagination = computed(() => {
  if (!props.report?.pagination) return null
  const { total = 0, page: current = 1, limit = rows.value.length || 1 } = props.report.pagination
  const totalPages = Math.max(1, Math.ceil(total / limit))
  const from = total ? (current - 1) * limit + 1 : 0
  const to = Math.min(current * limit, total)
  return { total, current, totalPages, from, to }
})

const hasRowActions = computed(() => !!props.rowActions?.length)
const columnCount = computed(() => columns.value.length + (hasRowActions.value ? 1 : 0))

function visibleRowActions(row) {
  return props.rowActions.filter((action) => !action.hidden?.(row))
}

/** Row + action currently running an async callback: `${rowKey}:${actionIndex}`. */
const runningActions = ref(new Set())

async function runRowAction(action, row, rowKey, actionIndex) {
  const id = `${rowKey}:${actionIndex}`
  if (runningActions.value.has(id)) return
  runningActions.value.add(id)
  try {
    await action.callback(row)
  } catch {
    // Request errors are already shown as a toast by the api interceptor.
  } finally {
    runningActions.value.delete(id)
  }
}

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
      v-if="title || slots.actions || hasFilters || hasRefresh"
      class="d-flex flex-wrap align-center justify-space-between ga-4 pa-4"
    >
      <div class="d-flex align-center ga-3">
        <span class="text-subtitle-1 font-weight-bold text-uppercase">{{ title }}</span>
        <v-chip v-if="report" label size="small" variant="tonal" class="font-weight-medium">
          {{ pagination?.total ?? rows.length }}
        </v-chip>
      </div>

      <div
        v-if="slots.actions || hasFilters || hasRefresh"
        class="d-flex flex-wrap align-center ga-2"
      >
        <slot name="actions" />

        <v-btn
          v-if="hasFilters"
          variant="outlined"
          rounded="lg"
          class="text-none report-table__filter-btn"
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
          class="report-table__filter-btn report-table__refresh-btn"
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
                :class="[cellAlign(column), { 'report-table__th--sortable': sortable }]"
                :aria-sort="ariaSort(column)"
                :tabindex="sortable ? 0 : undefined"
                @click="toggleOrder(column)"
                @keydown.enter.prevent="toggleOrder(column)"
                @keydown.space.prevent="toggleOrder(column)"
              >
                <span class="report-table__th-content">
                  {{ column.label }}
                  <v-icon
                    v-if="sortable"
                    size="14"
                    class="report-table__order-icon"
                    :class="{ 'report-table__order-icon--active': columnOrder(column) }"
                  >
                    {{ columnOrder(column) === 'desc' ? 'mdi-arrow-down' : 'mdi-arrow-up' }}
                  </v-icon>
                </span>
              </th>
              <th v-if="hasRowActions" class="text-caption text-medium-emphasis text-end">Ações</th>
            </tr>
          </thead>

          <tbody>
            <tr v-for="(row, index) in rows" :key="idKey ? row[idKey] : index">
              <td v-for="column in columns" :key="column.key" :class="cellAlign(column)">
                <slot
                  :name="`cell-${column.key}`"
                  :value="row[column.key]"
                  :row="row"
                  :column="column"
                >
                  <div
                    v-if="column.type === 'list'"
                    class="d-flex flex-column py-2 text-caption text-medium-emphasis"
                  >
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

              <td v-if="hasRowActions" class="text-end report-table__actions">
                <template v-for="(action, i) in visibleRowActions(row)" :key="i">
                  <v-tooltip :text="action.label" :disabled="!action.label" location="top">
                    <template #activator="{ props: tooltipProps }">
                      <v-btn
                        v-bind="tooltipProps"
                        :icon="action.icon"
                        :color="action.color"
                        :aria-label="action.label"
                        :loading="runningActions.has(`${idKey ? row[idKey] : index}:${i}`)"
                        variant="text"
                        size="small"
                        density="comfortable"
                        @click="runRowAction(action, row, idKey ? row[idKey] : index, i)"
                      />
                    </template>
                  </v-tooltip>
                </template>
              </td>
            </tr>

            <tr v-if="report && !rows.length">
              <td
                :colspan="columnCount || 1"
                class="text-center text-body-2 text-medium-emphasis py-8"
              >
                {{ emptyText }}
              </td>
            </tr>
          </tbody>
        </v-table>
      </div>

      <template v-if="pagination">
        <v-divider />

        <div class="d-flex flex-wrap align-center justify-space-between ga-4 px-4 py-3">
          <span class="text-caption text-medium-emphasis">
            Exibindo {{ pagination.from }}–{{ pagination.to }} de {{ pagination.total }}
            {{ itemsLabel }}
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
    </template>
  </v-card>
</template>

<style scoped>
.report-table__actions {
  white-space: nowrap;
}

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

.report-table__th-content {
  display: inline-flex;
  align-items: center;
  gap: 4px;
}

.report-table__th--sortable {
  cursor: pointer;
  user-select: none;
}

.report-table__th--sortable:hover,
.report-table__th--sortable:focus-visible {
  color: rgb(var(--v-theme-on-surface)) !important;
}

/* Unordered columns show a faint arrow on hover only, as a hint that they can be ordered. */
.report-table__order-icon {
  opacity: 0;
  transition: opacity 0.15s;
}

.report-table__th--sortable:hover .report-table__order-icon,
.report-table__th--sortable:focus-visible .report-table__order-icon {
  opacity: 0.4;
}

.report-table__order-icon--active,
.report-table__th--sortable:hover .report-table__order-icon--active {
  opacity: 1;
  color: rgb(var(--v-theme-primary));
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

/* Same height as the text buttons beside it (icon buttons are taller by default). */
.report-table__refresh-btn {
  width: var(--v-btn-height) !important;
  height: var(--v-btn-height) !important;
}

.report-table__page-btn,
.report-table__filter-btn {
  border-color: rgba(var(--v-border-color), var(--v-border-opacity));
}
</style>
