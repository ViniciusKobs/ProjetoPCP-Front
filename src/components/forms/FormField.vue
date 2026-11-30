<script setup>
import { computed, onMounted, ref } from 'vue'
import { useDebounceFn } from '@vueuse/core'
import { fieldRules, isEmptyValue } from '../../utils/fields'

/**
 * Renders one input from a field config (format: src/utils/fields.js).
 * Used by every generic modal, so all of them look and behave the same.
 */
const props = defineProps({
  field: { type: Object, required: true },
})

const model = defineModel({ default: null })

const rules = computed(() => fieldRules(props.field))
const label = computed(() => (props.field.required ? `${props.field.label} *` : props.field.label))

const common = computed(() => ({
  label: label.value,
  placeholder: props.field.placeholder,
  rules: rules.value,
  hideDetails: 'auto',
  variant: 'outlined',
  density: 'comfortable',
}))

// --- Server-side option search (`fetchOptions`) -------------------------------

const isRemote = computed(() => typeof props.field.fetchOptions === 'function')
const isAutocomplete = computed(
  () => props.field.type === 'select' && (props.field.searchable || isRemote.value),
)

const remoteOptions = ref([])
/** Options already picked, kept so their labels still show after a new search. */
const pickedOptions = ref([])
const searching = ref(false)
let latestSearch = 0

async function loadOptions(search = '') {
  const id = ++latestSearch
  searching.value = true
  try {
    const options = await props.field.fetchOptions(search ?? '')
    if (id === latestSearch) remoteOptions.value = options ?? []
  } catch {
    // The api interceptor already shows a toast with the error.
  } finally {
    if (id === latestSearch) searching.value = false
  }
}

const searchOptions = useDebounceFn(loadOptions, 300)

const focused = ref(false)

/**
 * Only searches for what the user types. v-autocomplete also writes the
 * selected option's label into its search text (on select, on blur, and while
 * unfocused whenever that label changes), and it emits that too; searching for
 * it would replace the options, change the label, and loop.
 */
function onSearch(search) {
  if (!isRemote.value || !focused.value) return
  if (search && items.value.some((option) => option.label === search)) return
  searchOptions(search)
}

// A value set before the options are loaded (e.g. reopening the filters) would
// show as the raw value; load the options once so it shows its label.
onMounted(() => {
  if (isRemote.value && !isEmptyValue(model.value)) loadOptions()
})

function onMenu(open) {
  if (open && isRemote.value && !remoteOptions.value.length) loadOptions()
}

function onSelect(value) {
  if (!isRemote.value) return
  const values = Array.isArray(value) ? value : [value]
  pickedOptions.value = [...pickedOptions.value, ...remoteOptions.value].filter(
    (option, i, all) =>
      values.includes(option.value) && all.findIndex((o) => o.value === option.value) === i,
  )
}

const items = computed(() => {
  if (!isRemote.value) return props.field.options ?? []
  const missing = pickedOptions.value.filter(
    (picked) => !remoteOptions.value.some((o) => o.value === picked.value),
  )
  return [...remoteOptions.value, ...missing]
})
</script>

<template>
  <v-autocomplete
    v-if="isAutocomplete"
    v-model="model"
    v-bind="common"
    :items="items"
    item-title="label"
    item-value="value"
    :multiple="field.multiple"
    :chips="field.multiple"
    :closable-chips="field.multiple"
    :loading="searching"
    :no-filter="isRemote"
    :no-data-text="searching ? 'Buscando...' : 'Nenhum resultado encontrado'"
    clearable
    @update:menu="onMenu"
    @update:focused="focused = $event"
    @update:search="onSearch"
    @update:model-value="onSelect"
  />

  <v-select
    v-else-if="field.type === 'select'"
    v-model="model"
    v-bind="common"
    :items="items"
    item-title="label"
    item-value="value"
    :multiple="field.multiple"
    :chips="field.multiple"
    :closable-chips="field.multiple"
    :clearable="!field.required"
  />

  <div v-else-if="field.type === 'radio'">
    <span class="text-body-2 font-weight-medium">{{ label }}</span>
    <v-radio-group
      v-model="model"
      :rules="rules"
      hide-details="auto"
      density="compact"
      class="mt-1"
    >
      <v-radio
        v-for="option in field.options"
        :key="String(option.value)"
        :label="option.label"
        :value="option.value"
      />
    </v-radio-group>
  </div>

  <div v-else-if="field.type === 'checkbox' && field.options">
    <span class="text-body-2 font-weight-medium">{{ label }}</span>
    <v-checkbox
      v-for="option in field.options"
      :key="String(option.value)"
      v-model="model"
      :label="option.label"
      :value="option.value"
      hide-details
      density="compact"
    />
  </div>

  <v-checkbox
    v-else-if="field.type === 'checkbox'"
    v-model="model"
    :label="label"
    :rules="rules"
    hide-details="auto"
    density="compact"
  />

  <v-text-field
    v-else-if="field.type === 'number'"
    v-model.number="model"
    v-bind="common"
    type="number"
    :step="field.integer ? 1 : 'any'"
    :min="field.min"
    :max="field.max"
    :clearable="!field.required"
  />

  <v-text-field
    v-else
    v-model="model"
    v-bind="common"
    :type="field.type === 'date' ? 'date' : 'text'"
    :clearable="!field.required"
  />
</template>
