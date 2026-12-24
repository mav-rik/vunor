<script setup lang="ts">
import VuButton from '@vunor/vue/Button'
import VuDialog from '@vunor/vue/Dialog'
import { ref } from 'vue'

const open = ref(false)
const answer = ref('')
</script>

<template>
  <div class="flex items-center gap-$m">
    <VuButton class="scope-error c8-filled" label="Delete project" @click="open = true" />
    <span>{{ answer }}</span>
    <VuDialog
      v-model:open="open"
      class="layer-0 max-w-26em"
      title="Delete this project?"
      modal
      rounded
      close-button
      :footer-buttons="[
        { label: 'Keep', class: 'c8-flat', closeDialog: true },
        { label: 'Delete', class: 'scope-error c8-filled', closeDialog: true },
      ]"
      @footer-click="answer = `You chose: ${$event}`"
    >
      <p>All files in it are removed.</p>
    </VuDialog>
  </div>
</template>
