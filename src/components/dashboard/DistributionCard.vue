<script setup>
/**
 * Card with a title, subtitle and a period selector in the header.
 * The body (chart + legend) goes in the default slot.
 */
defineProps({
  title: { type: String, required: true },
  subtitle: { type: String, default: '' },
  /** Period selector items; without them the selector isn't shown. */
  options: { type: Array, default: () => [] },
  selectWidth: { type: [String, Number], default: 144 },
  /** Hide the title/selector bar (e.g. while there's no report to filter). */
  hideHeader: { type: Boolean, default: false },
})

const selected = defineModel({ type: [String, Number] })
</script>

<template>
  <v-card flat border rounded="lg" class="fill-height">
    <template v-if="!hideHeader">
      <div class="d-flex align-start justify-space-between ga-4 pa-4 pb-3">
        <div>
          <div class="text-subtitle-1 font-weight-bold">{{ title }}</div>
          <div v-if="subtitle" class="text-caption text-medium-emphasis">{{ subtitle }}</div>
        </div>

        <v-select
          v-if="options.length"
          v-model="selected"
          :items="options"
          :style="{ width: `${selectWidth}px` }"
          variant="outlined"
          density="compact"
          hide-details
          class="flex-grow-0 flex-shrink-0"
        />
      </div>

      <v-divider class="mx-4" />
    </template>

    <div class="pa-4">
      <slot />
    </div>
  </v-card>
</template>
