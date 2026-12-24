<script setup lang="ts">
import VuRadioGroup from '@vunor/vue/RadioGroup'
import { ref } from 'vue'

const size = ref('Medium')
</script>

<template>
  <VuRadioGroup
    v-model="size"
    class="scope-primary"
    label="Size"
    label-visible
    row
    :items="['Small', 'Medium', 'Large']"
    :disabled-values="['Large']"
  />
</template>
