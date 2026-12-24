<script setup lang="ts">
import VuSlider from '@vunor/vue/Slider'
import { ref } from 'vue'

const volume = ref([40])
const price = ref([20, 70])
</script>

<template>
  <div class="scope-primary flex flex-col gap-$m">
    <VuSlider v-model="volume" label="Volume" display-value />
    <VuSlider v-model="price" label="Price" display-value :thumbs="2" :step="5" />
  </div>
</template>
