<script setup lang="ts">
import VuInput from '@vunor/vue/Input'
import { ref } from 'vue'

const text = ref('')
</script>

<template>
  <div class="scope-primary flex flex-col gap-$m">
    <VuInput v-model="text" label="flat" />
    <VuInput v-model="text" label="filled" design="filled" />
    <VuInput v-model="text" label="round" design="round" />
  </div>
</template>
