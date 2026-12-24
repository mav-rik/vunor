<script setup lang="ts">
import Frame from '../idea/Frame.vue'
import { data } from '../idea/palettes.data'
import Ramp from '../idea/Ramp.vue'
</script>

<template>
  <Frame caption="Shades 50 to 900. The grey lines show how bright each shade looks to the eye.">
    <div class="flex flex-col gap-$l">
      <div v-for="{ flatness, blue, yellow } in data.flatness" :key="flatness" class="grid gap-$s">
        <strong>flatness: {{ flatness }}</strong>
        <Ramp :shades="blue" label="Blue" eye />
        <Ramp :shades="yellow" label="Yellow" eye />
      </div>
    </div>
  </Frame>
</template>
