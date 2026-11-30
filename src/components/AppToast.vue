<script setup>
import { useToastStore } from '../stores/toast.store'

const toastStore = useToastStore()
</script>

<template>
  <div class="app-toast">
    <TransitionGroup name="app-toast">
      <v-alert
        v-for="toast in toastStore.toasts"
        :key="toast.id"
        :color="toast.color"
        :text="toast.message"
        variant="flat"
        elevation="6"
        class="app-toast__item"
        role="status"
        @click="toastStore.dismiss(toast.id)"
      />
    </TransitionGroup>
  </div>
</template>

<style scoped>
.app-toast {
  position: fixed;
  top: 16px;
  right: 16px;
  z-index: 3000;
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 8px;
  pointer-events: none;
}

.app-toast__item {
  width: 360px;
  max-width: calc(100vw - 32px);
  cursor: pointer;
  pointer-events: auto;
}

.app-toast-enter-active,
.app-toast-leave-active {
  transition:
    opacity 0.2s ease,
    transform 0.2s ease;
}

.app-toast-enter-from,
.app-toast-leave-to {
  opacity: 0;
  transform: translateX(24px);
}

.app-toast-move {
  transition: transform 0.2s ease;
}

/* Take leaving toasts out of the flow so the others slide up smoothly. */
.app-toast-leave-active {
  position: absolute;
  right: 0;
}
</style>
