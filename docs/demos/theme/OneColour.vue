<script setup lang="ts">
import Frame from '../idea/Frame.vue'
import { data } from '../idea/palettes.data'
import Ramp from '../idea/Ramp.vue'
</script>

<template>
  <Frame caption="From one colour in the settings to the parts of a page.">
    <div class="scope-primary flex flex-col gap-$m">
      <div>
        <span class="text-callout">1. Your colour, {{ data.seeds.primary }}</span>
        <div class="seed" :style="{ background: data.seeds.primary }"></div>
      </div>
      <Ramp :shades="data.primary" label="2. Ten shades, 50 to 900" />
      <div class="two">
        <Ramp :shades="data.light" label="3. Layers 0 to 4, light" />
        <Ramp :shades="data.dark" label="and dark" />
      </div>
      <div>
        <span class="text-callout">4. The classes choose among them</span>
        <div class="flex flex-wrap items-center gap-$m mt-$xs">
          <button class="c8-filled btn">c8-filled</button>
          <span class="surface-100 rounded-base p-$s">surface-100</span>
          <span class="layer-1 border rounded-base p-$s">layer-1</span>
          <span class="text-current-hl">text-current-hl</span>
        </div>
      </div>
    </div>
  </Frame>
</template>

<style scoped>
.seed {
  width: 64px;
  height: 32px;
  margin-top: 4px;
}
.two {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
}
</style>
