<script setup lang="ts">
import VuCheckbox from '@vunor/vue/Checkbox'
import { ref } from 'vue'

const all = ref<boolean | 'indeterminate'>('indeterminate')
const news = ref(true)
const terms = ref(false)
</script>

<template>
  <div class="scope-primary flex flex-col gap-$m">
    <VuCheckbox v-model="all" label="Select all" />
    <VuCheckbox v-model="news" label="Send me news" />
    <VuCheckbox v-model="terms" label="I agree" :error="!terms && 'Please agree first.'" />
  </div>
</template>
