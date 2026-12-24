<script setup lang="ts">
import Frame from '../idea/Frame.vue'
import { data } from '../idea/palettes.data'
import Ramp from '../idea/Ramp.vue'
</script>

<template>
  <Frame caption="An orange with three settings. Only the ends change, shade 500 stays.">
    <div class="flex flex-col gap-$m">
      <Ramp :shades="data.ends.none" label="saturate 0, vivid 0" />
      <Ramp :shades="data.ends.saturate" label="saturate -0.5: greyer ends" />
      <Ramp :shades="data.ends.vivid" label="vivid 1: ends of a neighbouring hue" />
    </div>
  </Frame>
</template>
