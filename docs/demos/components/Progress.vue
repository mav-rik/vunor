<script setup lang="ts">
import VuInnerLoading from '@vunor/vue/InnerLoading'
import VuLoadingIndicator from '@vunor/vue/LoadingIndicator'
import VuProgressBar from '@vunor/vue/ProgressBar'
</script>

<template>
  <div class="scope-primary flex flex-col gap-$l">
    <VuProgressBar :model-value="62" class="h-$xs" />
    <VuLoadingIndicator size="2em" />
    <div class="relative layer-1 border rounded-base p-$l">
      A part of the page that is loading
      <VuInnerLoading />
    </div>
  </div>
</template>
