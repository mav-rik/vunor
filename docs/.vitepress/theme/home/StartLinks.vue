<script setup lang="ts">
/** The way in, and one more link. */
defineProps<{ also: string; href: string }>()
</script>

<template>
  <div class="start-links">
    <a href="/guide/quick-start">Get started</a>
    <a :href="href">{{ also }}</a>
  </div>
</template>

<style scoped>
.start-links {
  display: flex;
  flex-wrap: wrap;
  gap: 14px;
}
a {
  display: inline-flex;
  align-items: center;
  gap: 12px;
  padding: 13px 26px;
  border-radius: 999px;
  background: var(--vp-c-bg);
  box-shadow:
    inset 0 0 0 2px var(--vp-c-brand-1),
    0 12px 24px -14px rgba(0, 0, 0, 0.5);
  color: var(--vp-c-text-1);
  font-family: var(--font-display);
  font-stretch: 110%;
  font-size: 17px;
  font-weight: 740;
}
a:hover {
  background: var(--vp-c-brand-soft);
}
/* The way in. */
a:first-child {
  background: var(--c-primary-600);
  color: #fff;
}
a:first-child:hover {
  background: var(--c-primary-700);
}
</style>
