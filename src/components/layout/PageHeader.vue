<script setup>
// Page title + description, with the standard spacing above the content.
defineProps({
  title: { type: String, required: true },
  description: { type: String, default: '' },
})
</script>

<template>
  <div class="mb-10">
    <h1 class="text-h4 font-weight-bold mb-1">{{ title }}</h1>
    <p v-if="description" class="text-body-2 text-medium-emphasis">{{ description }}</p>
  </div>
</template>
