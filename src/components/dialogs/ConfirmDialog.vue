<script setup>
import { ref } from 'vue'

/**
 * Confirmation modal for an action (e.g. starting or cancelling an order).
 * Opened with `v-model:open`; the message goes in the default slot.
 *
 * The confirm button calls `confirm()`. If it resolves, the modal closes and
 * emits `success` with the result; if it rejects, the modal stays open so the
 * user can retry or cancel (the api interceptor already shows the error toast).
 *
 * @example
 * <ConfirmDialog
 *   v-model:open="cancelOpen"
 *   title="Cancelar ordem de produção"
 *   confirm-label="Cancelar ordem"
 *   confirm-color="error"
 *   :confirm="() => productionOrdersService.cancel(selected.id)"
 *   @success="table.load"
 * >
 *   Cancelar a ordem <strong>{{ selected.numero }}</strong>?
 * </ConfirmDialog>
 */
const props = defineProps({
  title: { type: String, required: true },
  /** async () => any — e.g. a service call. */
  confirm: { type: Function, required: true },
  confirmLabel: { type: String, default: 'Confirmar' },
  /** Theme color of the confirm button (e.g. 'primary', 'success', 'error'). */
  confirmColor: { type: String, default: 'primary' },
  maxWidth: { type: [Number, String], default: 440 },
})

const emit = defineEmits(['success'])

const open = defineModel('open', { type: Boolean, default: false })

const running = ref(false)

async function onConfirm() {
  if (running.value) return
  running.value = true
  try {
    const result = await props.confirm()
    open.value = false
    emit('success', result)
  } catch {
    // The api interceptor already shows the error toast; keep the modal open.
  } finally {
    running.value = false
  }
}
</script>

<template>
  <v-dialog v-model="open" :max-width="maxWidth" :persistent="running">
    <v-card rounded="lg">
      <v-card-title class="pa-4">
        <span class="text-subtitle-1 font-weight-bold text-wrap">{{ title }}</span>
      </v-card-title>

      <v-card-text class="px-4 pt-0 pb-2 text-body-2">
        <slot />
      </v-card-text>

      <v-card-actions class="pa-4">
        <v-spacer />
        <v-btn
          variant="text"
          rounded="lg"
          class="text-none"
          :disabled="running"
          @click="open = false"
        >
          Voltar
        </v-btn>
        <v-btn
          :color="confirmColor"
          variant="flat"
          rounded="lg"
          class="text-none"
          :loading="running"
          @click="onConfirm"
        >
          {{ confirmLabel }}
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>
