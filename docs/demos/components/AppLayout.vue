<script setup lang="ts">
import VuAppLayout from '@vunor/vue/AppLayout'
import VuAppToasts from '@vunor/vue/AppToasts'
</script>

<template>
  <VuAppLayout header left class="layer-0" header-class="border-b" left-class="border-r p-$m">
    <template #header>My app</template>
    <template #left>Navigation</template>
    <p>The page</p>
    <VuAppToasts />
  </VuAppLayout>
</template>
