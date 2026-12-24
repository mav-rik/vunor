<script setup lang="ts">
import PlainDemo from '../../../demos/home/PlainDemo.vue'
import MarkedCode from './MarkedCode.vue'
import SectionHead from './SectionHead.vue'

const CODE = `
<form class="‹page|layer-0› border rounded-base p-$l flex flex-col gap-$m">
  <h3 class="text-h4">Stay in touch</h3>
  <input class="‹own|i8-bare› h-fingertip px-$m rounded-base"
         placeholder="Your name">
  <button class="‹main|scope-primary c8-filled› btn rounded-base">
    Subscribe
  </button>
</form>`
</script>

<template>
  <section>
    <div class="inner">
      <SectionHead
        title="Works without Vue, too."
        line="The theme is plain CSS classes. Use them in React, Svelte or a plain HTML page: UnoCSS finds them in your files and writes only the CSS you use."
        more="/guide/without-vue"
        about="Vunor without Vue"
      />
      <div class="plain show">
        <div class="sheet night">
          <p class="file">index.html</p>
          <MarkedCode :code="CODE" />
        </div>
        <div class="vu"><PlainDemo /></div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.plain {
  display: grid;
  gap: 24px;
}
.plain > * {
  min-width: 0;
}
@media (min-width: 900px) {
  .plain {
    grid-template-columns: 1.618fr 1fr;
    align-items: center;
  }
}
</style>
