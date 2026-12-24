<script setup lang="ts">
import Frame from './Frame.vue'
import Meaning from './Meaning.vue'
</script>

<template>
  <Frame
    caption="The same classes twice: in light mode, and inside an element with the class dark."
  >
    <div class="pair">
      <div class="sun"><Meaning /></div>
      <div class="dark"><Meaning /></div>
    </div>
  </Frame>
</template>

<style scoped>
.pair {
  display: grid;
  gap: 16px;
}
@media (min-width: 640px) {
  .pair {
    grid-template-columns: 1fr 1fr;
  }
}
</style>
