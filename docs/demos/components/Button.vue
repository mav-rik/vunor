<script setup lang="ts">
import VuButton from '@vunor/vue/Button'
import { ref } from 'vue'

const saving = ref(false)
function save() {
  saving.value = true
  setTimeout(() => (saving.value = false), 1500)
}
</script>

<template>
  <div class="scope-primary flex flex-wrap gap-$s">
    <VuButton class="c8-filled" label="Save" :loading="saving" @click="save" />
    <VuButton class="c8-light" label="Calendar" icon="i--calendar" />
    <VuButton class="c8-flat btn-square" icon="i--search" aria-label="Search" />
    <VuButton class="c8-chrome" label="Disabled" disabled />
  </div>
</template>
