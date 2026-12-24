<script setup lang="ts">
import VuMenu from '@vunor/vue/Menu'
import VuPopover from '@vunor/vue/Popover'
import { ref } from 'vue'

const page = ref('profile')
const items = [
  { value: 'profile', label: 'Profile', group: 'Account' },
  { value: 'billing', label: 'Billing', group: 'Account' },
  { value: 'help', label: 'Help', group: 'More' },
]
</script>

<template>
  <VuPopover class="c8-chrome" label="Open the menu" icon="i--layers" align="start">
    <template #content>
      <div class="popup-card w-16em">
        <VuMenu v-model="page" :items="items" empty-text="Nothing found" />
      </div>
    </template>
  </VuPopover>
</template>
