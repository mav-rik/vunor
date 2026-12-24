<script setup lang="ts">
import MeaningDemo from '../../../demos/home/MeaningDemo.vue'
import MarkedCode from './MarkedCode.vue'
import SectionHead from './SectionHead.vue'

const CODE = `
<div class="‹page|layer-0› border p-$m rounded-base">
  <strong class="text-h6">Order 1042</strong>

  <div class="‹bad|scope-error surface-100› p-$s">
    Payment failed.
  </div>

  <button class="‹main|scope-primary c8-filled› btn">
    Try again
  </button>
</div>`
</script>

<template>
  <section class="band">
    <div class="inner">
      <SectionHead
        title="Say what it means. Dark mode comes along."
        line="You write `scope-error` for a mistake and `layer-0` for the background, not a colour code. Vunor knows the right shade for light and for dark, so you write each class once."
        more="/guide/the-main-idea"
        about="the main idea"
      />
      <div class="meaning show">
        <div class="sheet night"><MarkedCode :code="CODE" /></div>
        <figure>
          <div class="vu sun"><MeaningDemo /></div>
          <figcaption>Light</figcaption>
        </figure>
        <figure>
          <div class="vu dark"><MeaningDemo /></div>
          <figcaption>Dark, the same classes</figcaption>
        </figure>
      </div>
    </div>
  </section>
</template>

<style scoped>
.meaning {
  display: grid;
  gap: 20px;
}
figure {
  min-width: 0;
  margin: 0;
}
figcaption {
  margin-top: 8px;
  color: var(--vp-c-text-2);
  font-size: 15px;
  text-align: center;
}
@media (min-width: 640px) {
  .meaning {
    grid-template-columns: 1fr 1fr;
    align-items: start;
  }
  .sheet {
    grid-column: span 2;
  }
}
@media (min-width: 1080px) {
  .meaning {
    grid-template-columns: 1.618fr 1fr 1fr;
  }
  .sheet {
    grid-column: auto;
  }
}
</style>
