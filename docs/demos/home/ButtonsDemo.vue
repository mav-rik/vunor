<script setup lang="ts">
import VuButton from '@vunor/vue/Button'

defineProps<{ changed?: boolean }>()
const buttons = [
  ['scope-primary', 'Save'],
  ['scope-good', 'Accept'],
  ['scope-error', 'Delete'],
]
</script>

<template>
  <div class="flex flex-wrap gap-$s">
    <VuButton
      v-for="[scope, label] in buttons"
      :key="label"
      :label
      :class="`${scope} ${changed ? 'c8-filled-changed' : 'c8-filled rounded-r0'}`"
    />
  </div>
</template>
