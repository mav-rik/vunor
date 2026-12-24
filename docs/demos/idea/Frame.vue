<script setup lang="ts">
/** A picture on a page: no source below it, a caption instead. */
defineProps<{ caption: string }>()
</script>

<template>
  <figure class="picture">
    <div class="vu vp-raw live layer-0"><slot /></div>
    <figcaption>{{ caption }}</figcaption>
  </figure>
</template>

<style scoped>
.picture {
  margin: 20px 0;
}
.live {
  padding: 24px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 10px;
}
figcaption {
  margin-top: 8px;
  color: var(--vp-c-text-2);
  font-size: 14px;
  line-height: 1.5;
}
@media (max-width: 639px) {
  .picture {
    margin-inline: -24px;
  }
  .live {
    border-inline: 0;
    border-radius: 0;
  }
  figcaption {
    padding: 0 24px;
  }
}
</style>
