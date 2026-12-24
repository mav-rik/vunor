<script setup lang="ts">
import VuOverflowContainer from '@vunor/vue/OverflowContainer'

const tags = ['Design', 'Writing', 'Research', 'Support', 'Sales', 'Training', 'Travel', 'Law']
</script>

<template>
  <VuOverflowContainer :items="tags" class="max-w-24em">
    <template #default="{ item }">
      <span class="scope-primary surface-100 rounded-base px-$s mr-$xs">{{ item }}</span>
    </template>
    <template #overflow="{ count }">+{{ count }}</template>
  </VuOverflowContainer>
</template>
