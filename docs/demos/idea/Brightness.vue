<script setup lang="ts">
import Frame from './Frame.vue'
import { data } from './palettes.data'

const rows = [
  { title: 'The same number: lightness 55% in HSL', swatches: data.sameNumber },
  { title: 'The same look: shade 600 in Vunor', swatches: data.sameLook },
]
</script>

<template>
  <Frame
    caption="White text on five colours, with its contrast. The grey line shows how bright each colour looks to the eye."
  >
    <div class="flex flex-col gap-$l">
      <div v-for="{ title, swatches } in rows" :key="title">
        <p class="text-callout">{{ title }}</p>
        <div class="line">
          <b v-for="s in swatches" :key="s.hex" :style="{ background: s.hex }">{{ s.white }} : 1</b>
        </div>
        <div class="line eye">
          <i
            v-for="s in swatches"
            :key="s.hex"
            :style="{ background: `oklab(${s.brightness.toFixed(3)} 0 0)` }"
          ></i>
        </div>
      </div>
    </div>
  </Frame>
</template>

<style scoped>
.line {
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  margin-top: 4px;
}
.line b {
  padding: 16px 2px;
  color: #fff;
  font-size: 15px;
  text-align: center;
  white-space: nowrap;
}
.eye i {
  height: 18px;
}
@media (max-width: 639px) {
  .line b {
    font-size: 13px;
  }
}
</style>
