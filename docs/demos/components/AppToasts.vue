<script setup lang="ts">
import { useAppToasts } from '@vunor/vue'
import VuAppToasts from '@vunor/vue/AppToasts'
import VuButton from '@vunor/vue/Button'

const { create } = useAppToasts()
const save = () => create({ title: 'Saved', message: 'Your changes are saved.', duration: 4000 })
</script>

<template>
  <VuButton class="scope-primary c8-filled" label="Save" @click="save" />
  <!-- Once in the app, near the root -->
  <VuAppToasts />
</template>
