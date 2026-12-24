<script setup lang="ts">
import VuCombobox from '@vunor/vue/Combobox'
import { ref } from 'vue'

const fruits = ['Apple', 'Banana', 'Cherry', 'Mango', 'Orange', 'Pear']
const one = ref('Apple')
const several = ref(['Banana', 'Cherry'])
</script>

<template>
  <div class="scope-primary flex flex-col gap-$m">
    <VuCombobox v-model="one" label="One" design="filled" :items="fruits" />
    <VuCombobox
      v-model="several"
      label="Several"
      design="filled"
      multiple
      checkbox-items
      :items="fruits"
    />
  </div>
</template>
