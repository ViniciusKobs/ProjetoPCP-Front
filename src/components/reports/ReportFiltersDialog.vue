<script setup>
import { ref, toRaw, watch } from 'vue'
import FormField from '../forms/FormField.vue'
import { defaultFilterValues, toFilterParams } from '../../utils/filters'

/**
 * Modal with one input per filter field (field format: src/utils/fields.js).
 * Changes are kept in a draft and applied when the modal closes, either through "Aplicar filtros" or by closing it (X, Esc, clicking
 * outside). The values model only updates, and so only triggers a new request,
 * if the resulting query params actually changed.
 */
const props = defineProps({
  fields: { type: Array, required: true },
  title: { type: String, default: 'Filtros' },
})

const open = defineModel('open', { type: Boolean, default: false })
const values = defineModel('values', { type: Object, default: () => ({}) })

const draft = ref({})

watch(open, (isOpen) => {
  if (isOpen) {
    // Start from the applied values each time the dialog opens.
    draft.value = { ...defaultFilterValues(props.fields), ...structuredClone(toRaw(values.value)) }
  } else if (
    JSON.stringify(toFilterParams(draft.value)) !== JSON.stringify(toFilterParams(values.value))
  ) {
    values.value = structuredClone(toRaw(draft.value))
  }
})

function clear() {
  draft.value = defaultFilterValues(props.fields)
}
</script>

<template>
  <v-dialog v-model="open" max-width="480" scrollable>
    <v-card rounded="lg">
      <v-card-title class="d-flex align-center justify-space-between pa-4">
        <span class="text-subtitle-1 font-weight-bold">{{ title }}</span>
        <v-btn
          icon="mdi-close"
          variant="text"
          size="small"
          aria-label="Fechar"
          @click="open = false"
        />
      </v-card-title>

      <v-divider />

      <v-card-text class="d-flex flex-column ga-4 pa-4">
        <FormField
          v-for="field in fields"
          :key="field.key"
          v-model="draft[field.key]"
          :field="field"
        />
      </v-card-text>

      <v-divider />

      <v-card-actions class="pa-4">
        <v-btn variant="text" class="text-none" @click="clear">Limpar</v-btn>
        <v-spacer />
        <v-btn color="primary" variant="flat" rounded="lg" class="text-none" @click="open = false">
          Aplicar filtros
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>
