<script setup lang="ts">
import type { Swatch } from './palettes.data'

/** The shades of a colour; `eye` adds a second line that shows only how bright each of them looks. */
defineProps<{ shades: Swatch[]; label: string; eye?: boolean; mark?: string }>()
</script>

<template>
  <div class="ramp" role="img" :aria-label="label">
    <span class="text-callout">{{ label }}</span>
    <div class="line">
      <i v-for="(shade, i) in shades" :key="i" :style="{ background: shade.hex }">{{
        shade.hex === mark ? '✓' : ''
      }}</i>
    </div>
    <div v-if="eye" class="line eye">
      <i
        v-for="(shade, i) in shades"
        :key="i"
        :style="{ background: `oklab(${shade.brightness.toFixed(3)} 0 0)` }"
      ></i>
    </div>
  </div>
</template>

<style scoped>
.ramp {
  display: grid;
  gap: 4px;
}
.line {
  display: flex;
}
.line i {
  display: grid;
  flex: 1;
  height: 32px;
  place-items: center;
  color: #000;
  font-style: normal;
}
.eye i {
  height: 14px;
}
</style>
