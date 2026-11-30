<script setup>
/** Legend list: colored dot + label on the left, formatted value on the right. */
defineProps({
  title: { type: String, default: '' },
  /** [{ key, label, color, formatted }] */
  items: { type: Array, required: true },
})
</script>

<template>
  <div class="chart-legend">
    <div
      v-if="title"
      class="chart-legend__title text-caption text-medium-emphasis text-uppercase mb-1"
    >
      {{ title }}
    </div>

    <template v-for="(item, index) in items" :key="item.key">
      <v-divider v-if="index > 0" />
      <div class="d-flex align-center justify-space-between ga-4 py-3">
        <div class="d-flex align-center ga-3 text-body-2">
          <span class="chart-legend__dot" :style="{ backgroundColor: item.color }" />
          {{ item.label }}
        </div>
        <span class="text-subtitle-1 font-weight-bold">{{ item.formatted }}</span>
      </div>
    </template>
  </div>
</template>

<style scoped>
.chart-legend__title {
  font-size: 0.7rem !important;
  letter-spacing: 0.04em;
}

.chart-legend__dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  flex-shrink: 0;
}
</style>
