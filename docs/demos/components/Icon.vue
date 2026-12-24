<script setup lang="ts">
import VuIcon from '@vunor/vue/Icon'
</script>

<template>
  <div class="flex items-center gap-$m">
    <VuIcon name="i--search" />
    <VuIcon name="i--calendar" class="icon-size-[2em]" />
    <span class="scope-error current-icon-hl"><VuIcon name="i--alert" /></span>
  </div>
</template>
