<script setup>
import { computed } from 'vue'

/**
 * SVG pie chart. Slices start at 12 o'clock and go clockwise, in array order.
 * Values are relative (they don't need to sum to 1).
 */
const props = defineProps({
  /** [{ key, label, value, color, formatted }] — `formatted` is shown inside the slice. */
  slices: { type: Array, required: true },
  /** Width/height in px. Omit to fill the container's width (stays square). */
  size: { type: Number, default: null },
  /** Slices smaller than this share of the total get no inner label (it wouldn't fit). */
  minLabelShare: { type: Number, default: 0.08 },
})

const LABEL_RADIUS = 0.62

function point(angle, radius = 1) {
  return [Math.cos(angle) * radius, Math.sin(angle) * radius]
}

const arcs = computed(() => {
  const visible = props.slices.filter((slice) => slice.value > 0)
  const total = visible.reduce((sum, slice) => sum + slice.value, 0)
  if (!total) return []

  let angle = -Math.PI / 2
  return visible.map((slice) => {
    const share = slice.value / total
    const start = angle
    const end = angle + share * 2 * Math.PI
    angle = end

    const [x0, y0] = point(start)
    const [x1, y1] = point(end)
    const largeArc = end - start > Math.PI ? 1 : 0
    const [lx, ly] = point((start + end) / 2, share === 1 ? 0 : LABEL_RADIUS)

    return {
      ...slice,
      share,
      // A 100% slice can't be drawn as an arc (start === end), so it's a circle.
      path: share === 1 ? null : `M 0 0 L ${x0} ${y0} A 1 1 0 ${largeArc} 1 ${x1} ${y1} Z`,
      labelX: lx,
      labelY: ly,
      showLabel: share >= props.minLabelShare,
    }
  })
})

const ariaLabel = computed(() =>
  arcs.value.map((arc) => `${arc.label}: ${arc.formatted ?? arc.value}`).join(', '),
)
</script>

<template>
  <svg
    :width="size ?? '100%'"
    :height="size ?? undefined"
    viewBox="-1.02 -1.02 2.04 2.04"
    role="img"
    :aria-label="ariaLabel"
    class="pie-chart"
  >
    <g v-for="arc in arcs" :key="arc.key" class="pie-chart__slice">
      <title>{{ arc.label }}: {{ arc.formatted ?? arc.value }}</title>
      <circle v-if="!arc.path" r="1" :fill="arc.color" />
      <path v-else :d="arc.path" :fill="arc.color" />
      <text
        v-if="arc.showLabel"
        :x="arc.labelX"
        :y="arc.labelY"
        text-anchor="middle"
        dominant-baseline="central"
        class="pie-chart__label"
      >
        {{ arc.formatted }}
      </text>
    </g>
  </svg>
</template>

<style scoped>
.pie-chart {
  display: block;
  overflow: visible;
  aspect-ratio: 1;
}

/* Surface-colored gap between slices. */
.pie-chart__slice path,
.pie-chart__slice circle {
  stroke: rgb(var(--v-theme-surface));
  stroke-width: 0.02;
  stroke-linejoin: round;
  transition: opacity 0.15s;
}

.pie-chart__slice:hover path,
.pie-chart__slice:hover circle {
  opacity: 0.85;
}

.pie-chart__label {
  fill: #fff;
  font-size: 0.15px;
  font-weight: 700;
  pointer-events: none;
}
</style>
