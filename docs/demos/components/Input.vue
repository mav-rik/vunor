<script setup lang="ts">
import VuInput from '@vunor/vue/Input'
import { ref } from 'vue'

const city = ref('')
const note = ref('')
const price = ref('20')
</script>

<template>
  <div class="scope-primary flex flex-col gap-$m">
    <VuInput v-model="city" label="City" design="filled" icon-prepend="i--search" />
    <VuInput v-model="price" label="Price" design="filled" hint="Without tax">
      <template #append><span class="pr-$m">€</span></template>
    </VuInput>
    <VuInput v-model="note" label="Note" design="filled" type="textarea" :maxlength="80" />
  </div>
</template>
