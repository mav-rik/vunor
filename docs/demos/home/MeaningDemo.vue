<script setup lang="ts">
import VuButton from '@vunor/vue/Button'
import VuIcon from '@vunor/vue/Icon'
</script>

<template>
  <div class="scope-neutral layer-1 p-$m rounded-base border">
    <div class="scope-neutral layer-0 p-$m rounded-base border flex flex-col gap-$m">
      <strong class="text-h6">Order 1042</strong>
      <div class="scope-error surface-100 p-$s rounded-base flex items-center gap-$s">
        <VuIcon name="i--alert" /><span class="text-callout">Payment failed.</span>
      </div>
      <VuButton class="scope-primary c8-filled rounded-base" label="Try again" />
    </div>
  </div>
</template>
