<script setup>
import { nextTick, ref, toRaw, watch } from 'vue'
import FormField from './FormField.vue'
import { defaultFieldValues } from '../../utils/fields'

/**
 * Generic create/edit modal built from a field config (format: src/utils/fields.js).
 * Each page places its own instance and opens it with `v-model:open` from any
 * button (usually one in the table's `actions` slot).
 *
 * On submit it validates the fields, then calls `submit(values)`, where values
 * is { [field.key]: value } (empty text/date fields are sent as null).
 * If the promise resolves, the modal closes and emits `success` with the
 * result; if it rejects, the modal stays open so the user can fix and retry
 * (the api interceptor already shows the error toast).
 *
 * @example
 * <FormDialog
 *   v-model:open="createOpen"
 *   title="Novo pedido"
 *   submit-label="Criar pedido"
 *   :fields="ORDER_FORM_FIELDS"
 *   :submit="ordersService.createOrder"
 *   @success="loadOrders"
 * />
 */
const props = defineProps({
  fields: { type: Array, required: true },
  title: { type: String, required: true },
  submitLabel: { type: String, default: 'Salvar' },
  /** async (values) => any — e.g. a service call. */
  submit: { type: Function, required: true },
  /** Starting values, e.g. the record being edited. Missing keys use the field defaults. */
  initialValues: { type: Object, default: () => ({}) },
  maxWidth: { type: [Number, String], default: 560 },
})

const emit = defineEmits(['success'])

const open = defineModel('open', { type: Boolean, default: false })

const form = ref(null)
const values = ref({})
const saving = ref(false)

// Fresh values each time the modal opens.
watch(open, async (isOpen) => {
  if (!isOpen) return
  values.value = {
    ...defaultFieldValues(props.fields),
    ...structuredClone(toRaw(props.initialValues)),
  }
  await nextTick()
  form.value?.resetValidation()
})

/** Empty text/date inputs become null, so the backend gets "no value" consistently. */
function toPayload() {
  return Object.fromEntries(
    Object.entries(values.value).map(([key, value]) => [key, value === '' ? null : value]),
  )
}

async function onSubmit() {
  const { valid } = await form.value.validate()
  if (!valid || saving.value) return

  saving.value = true
  try {
    const result = await props.submit(toPayload())
    open.value = false
    emit('success', result)
  } catch {
    // The api interceptor already shows the error toast; keep the modal open.
  } finally {
    saving.value = false
  }
}
</script>

<template>
  <v-dialog v-model="open" :max-width="maxWidth" :persistent="saving" scrollable>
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
          :disabled="saving"
          @click="open = false"
        />
      </v-card-title>

      <v-divider />

      <v-card-text class="pa-4">
        <v-form ref="form" :disabled="saving" @submit.prevent="onSubmit">
          <v-row dense>
            <v-col v-for="field in fields" :key="field.key" cols="12" :md="field.cols ?? 12">
              <FormField v-model="values[field.key]" :field="field" />
            </v-col>
          </v-row>
          <!-- Lets Enter submit the form. -->
          <button type="submit" hidden />
        </v-form>
      </v-card-text>

      <v-divider />

      <v-card-actions class="pa-4">
        <v-spacer />
        <v-btn
          color="primary"
          variant="flat"
          rounded="lg"
          class="text-none"
          :loading="saving"
          @click="onSubmit"
        >
          {{ submitLabel }}
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>
