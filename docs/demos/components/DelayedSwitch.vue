<script setup lang="ts">
import VuButton from '@vunor/vue/Button'
import VuDelayedSwitch from '@vunor/vue/DelayedSwitch'
import { ref } from 'vue'

const busy = ref(false)
</script>

<template>
  <div class="flex items-center gap-$m">
    <VuButton class="c8-chrome" label="On or off" @click="busy = !busy" />
    <span>Now: {{ busy }}</span>
    <VuDelayedSwitch v-slot="{ on }" :value="busy" :delay-off="1000">
      <span>One second later: {{ on }}</span>
    </VuDelayedSwitch>
  </div>
</template>
