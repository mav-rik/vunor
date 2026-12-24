<script setup lang="ts">
import Frame from '../idea/Frame.vue'
import { data } from '../idea/palettes.data'
import Ramp from '../idea/Ramp.vue'
</script>

<template>
  <Frame caption="The yellow #edd812. The tick marks the shade that is exactly this colour.">
    <div class="flex flex-col gap-$m">
      <Ramp
        :shades="data.exact.off"
        :mark="data.seeds.secondary"
        label="preserveInputColor: false"
      />
      <Ramp :shades="data.exact.on" :mark="data.seeds.secondary" label="preserveInputColor: true" />
    </div>
  </Frame>
</template>
