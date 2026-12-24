<script setup lang="ts">
import ButtonsDemo from '../../../demos/home/ButtonsDemo.vue'
import MarkedCode from './MarkedCode.vue'
import SectionHead from './SectionHead.vue'

const CODE = `
shortcuts: [
  vunorShortcuts({
    ‹main|'c8-filled'›: { '': ‹own|'rounded-full uppercase'› },
  }),
]`
</script>

<template>
  <section>
    <div class="inner split">
      <SectionHead
        title="Restyle every button in one place."
        line="The look of a filled button has a name, `c8-filled`. Add your own classes under that name and every such button changes, while hover, focus and dark mode stay as they were."
        more="/guide/custom-styles"
        about="your own styles"
      />
      <div class="change">
        <figure>
          <figcaption>Before</figcaption>
          <div class="vu"><ButtonsDemo /></div>
        </figure>
        <div class="sheet night">
          <p class="file">uno.config.ts</p>
          <MarkedCode :code="CODE" />
        </div>
        <figure>
          <figcaption>After</figcaption>
          <div class="vu"><ButtonsDemo changed /></div>
        </figure>
      </div>
    </div>
  </section>
</template>

<style scoped>
.change {
  display: grid;
  gap: 20px;
}
figure {
  margin: 0;
}
figcaption {
  margin-bottom: 8px;
  color: var(--vp-c-text-2);
  font-size: 15px;
}
</style>
