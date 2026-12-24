<script setup lang="ts">
import Frame from './Frame.vue'
import { data } from './palettes.data'
</script>

<template>
  <Frame caption="One piece of HTML in three themes that differ only in the main colour.">
    <div class="themes">
      <div
        v-for="{ primary, vars } in data.themes"
        :key="primary"
        class="layer-1 border rounded-base p-$m flex flex-col items-start gap-$s"
        :style="vars"
      >
        <span class="text-callout">primary: {{ primary }}</span>
        <strong class="text-current-hl">Free delivery</strong>
        <span class="surface-100 rounded-base px-$s py-$xs">Until Sunday</span>
        <button class="c8-filled btn">Order</button>
      </div>
    </div>
  </Frame>
</template>

<style scoped>
.themes {
  display: grid;
  gap: 16px;
}
/* What a `scope-*` class sets next to the shades */
.themes > div {
  --current-hl-text: var(--scope-color-700);
}
.dark .themes > div {
  --current-hl-text: var(--scope-color-300);
}
@media (min-width: 640px) {
  .themes {
    grid-template-columns: repeat(3, 1fr);
  }
}
</style>
