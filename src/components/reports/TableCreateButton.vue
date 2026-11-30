<script setup>
// "+ <label>" button for a table's actions slot (ReportTableCard #actions),
// e.g. <TableCreateButton label="Novo pedido" :callback="() => (createOpen = true)" />.
defineProps({
  label: { type: String, required: true },
  callback: { type: Function, required: true },
})
</script>

<template>
  <v-btn
    color="success"
    variant="flat"
    rounded="lg"
    class="text-none"
    prepend-icon="mdi-plus"
    @click="callback"
  >
    {{ label }}
  </v-btn>
</template>
