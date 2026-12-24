<script setup lang="ts">
import GalleryDemo from '../../../demos/home/GalleryDemo.vue'
import SectionHead from './SectionHead.vue'
</script>

<template>
  <section class="band">
    <div class="inner">
      <SectionHead
        title="28 Vue components, ready to use."
        line="Inputs, selects, dialogs, tabs, a date picker and more, ready in your theme. They are built on Reka UI, and you can use them with the keyboard alone."
        more="/components/"
        about="the components"
      />
      <div class="vu show"><GalleryDemo /></div>
    </div>
  </section>
</template>
