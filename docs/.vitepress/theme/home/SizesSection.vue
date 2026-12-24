<script setup lang="ts">
import SizesDemo from '../../../demos/home/SizesDemo.vue'
import SectionHead from './SectionHead.vue'
</script>

<template>
  <section>
    <div class="inner">
      <SectionHead
        title="Sizes that belong together."
        line="Each gap is 1.618 times the one before it, and text sizes come from the same number, the golden ratio. So a page looks even without you counting pixels."
        more="/guide/spacing"
        about="sizes"
      />
      <div class="vu show"><SizesDemo /></div>
    </div>
  </section>
</template>
