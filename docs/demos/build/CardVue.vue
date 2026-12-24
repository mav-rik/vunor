<script setup lang="ts">
import VuCard from '@vunor/vue/Card'
import VuCardHeader from '@vunor/vue/CardHeader'
</script>

<template>
  <div class="flex flex-wrap items-start gap-$m">
    <VuCard level="h4" rounded class="layer-0 border flex-1">
      <VuCardHeader>Storage</VuCardHeader>
      <p>12 of 50 GB used</p>
    </VuCard>
    <VuCard level="h4" rounded dense class="layer-0 border flex-1">
      <VuCardHeader>Storage, dense</VuCardHeader>
      <p>12 of 50 GB used</p>
    </VuCard>
  </div>
</template>
