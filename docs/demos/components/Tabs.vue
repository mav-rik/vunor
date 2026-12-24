<script setup lang="ts">
import VuTabs from '@vunor/vue/Tabs'
import { ref } from 'vue'

const tab = ref('one')
</script>

<template>
  <VuTabs
    v-model="tab"
    class="scope-primary"
    indicator
    :tabs="[
      { value: 'one', label: 'Overview' },
      { value: 'two', label: 'Members' },
    ]"
  >
    <template #one><p class="py-$m">What the project is about.</p></template>
    <template #two><p class="py-$m">Who works on it.</p></template>
  </VuTabs>
</template>
