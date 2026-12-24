<script setup lang="ts">
import VuButton from '@vunor/vue/Button'
import VuPopover from '@vunor/vue/Popover'
</script>

<template>
  <VuPopover class="c8-chrome" label="Details" align="start" :side-offset="6">
    <template #content="{ close }">
      <div class="popup-card p-$m max-w-20em flex flex-col gap-$s items-start">
        <p>Your trial ends in five days.</p>
        <VuButton class="scope-primary c8-filled" label="Got it" @click="close()" />
      </div>
    </template>
  </VuPopover>
</template>
