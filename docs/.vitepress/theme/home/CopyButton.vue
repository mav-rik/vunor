<script setup lang="ts">
import { ref } from 'vue'

const props = defineProps<{ text: string; about: string }>()

const copied = ref(false)
let timer: ReturnType<typeof setTimeout> | undefined

async function copy() {
  try {
    await navigator.clipboard.writeText(props.text)
  } catch {
    return // The browser forbids it: the text can still be selected
  }
  copied.value = true
  clearTimeout(timer)
  timer = setTimeout(() => (copied.value = false), 1600)
}
</script>

<template>
  <button type="button" class="copy" @click="copy">
    {{ copied ? 'Copied' : 'Copy' }}<span class="visually-hidden"> {{ about }}</span>
  </button>
  <!-- Beside the button: inside, a screen reader would not take it for the button's name -->
  <span class="visually-hidden" role="status">{{ copied ? 'Copied' : '' }}</span>
</template>

<style scoped>
.copy {
  min-width: 82px;
  padding: 7px 14px;
  border-radius: 8px;
  background: var(--vp-c-brand-1);
  color: var(--vp-c-bg);
  font-size: 14px;
  font-weight: 700;
}
.copy:hover {
  background: #fff;
}
@media (scripting: none) {
  .copy {
    display: none;
  }
}
</style>
