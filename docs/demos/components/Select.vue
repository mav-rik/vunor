<script setup lang="ts">
import VuSelect from '@vunor/vue/Select'
import { ref } from 'vue'

const country = ref('nl')
const city = ref('Paris')
</script>

<template>
  <div class="scope-primary flex flex-col gap-$m">
    <VuSelect
      v-model="country"
      label="Country"
      design="filled"
      :items="[
        { value: 'ca', label: 'Canada' },
        { value: 'nl', label: 'Netherlands' },
      ]"
    />
    <VuSelect
      v-model="city"
      label="City"
      design="filled"
      :items="{ America: ['Boston', 'Toronto'], Europe: ['London', 'Paris'] }"
    />
  </div>
</template>
