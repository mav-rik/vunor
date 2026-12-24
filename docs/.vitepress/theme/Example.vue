<script setup lang="ts">
import { defineAsyncComponent } from 'vue'

/**
 * A live example on `layer-0`, as on the page of an app: the component of `demos/<name>.vue`, and its source from the slot.
 */
const { name } = defineProps<{ name: string }>()

const demos = import.meta.glob<{ default: object }>([
  '../../demos/**/*.vue',
  '!../../demos/home/**',
])
const load = demos[`../../demos/${name}.vue`]
if (!load) {
  throw new Error(`No example ${name}`)
}
const Demo = defineAsyncComponent(load as () => Promise<{ default: object }>)
</script>

<template>
  <div class="example">
    <div class="vu vp-raw live layer-0"><Demo /></div>
    <div class="source"><slot /></div>
  </div>
</template>

<style scoped>
.example {
  margin: 20px 0;
}
.live {
  padding: 24px;
  border: 1px solid var(--vp-c-divider);
  border-bottom: 0;
  border-radius: 10px 10px 0 0;
  overflow-x: auto;
}
.source :deep(div[class*='language-']) {
  margin: 0;
  border-radius: 0 0 10px 10px;
}
@media (max-width: 639px) {
  .live {
    margin: 0 -24px;
    padding: 24px;
    border-inline: 0;
    border-radius: 0;
  }
}
</style>
