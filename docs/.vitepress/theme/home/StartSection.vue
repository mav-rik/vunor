<script setup lang="ts">
import StartLinks from './StartLinks.vue'
</script>

<template>
  <section class="band end">
    <div class="inner">
      <div>
        <h2>Give your app its own look.</h2>
        <code>npm install vunor unocss</code>
      </div>
      <StartLinks also="GitHub" href="https://github.com/mav-rik/vunor" />
    </div>
  </section>
</template>

<style scoped>
.landing .end {
  padding-block: 96px;
  background: var(--c-primary-600);
}
h2 {
  color: #fff;
}
code {
  display: block;
  margin-top: 12px;
  color: #fff;
  font-family: var(--vp-font-family-mono);
  font-size: 17px;
  font-weight: 600;
  overflow-wrap: anywhere;
}
.start-links :deep(a) {
  box-shadow: none;
}
.start-links :deep(a:first-child),
.start-links :deep(a:first-child:hover) {
  background: var(--c-secondary-200);
  color: var(--c-secondary-900);
}
.start-links :deep(a:last-child) {
  background: #fff;
  color: #111;
}
.inner {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 28px 48px;
}
</style>
