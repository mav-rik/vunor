<script setup lang="ts">
/** What a section says: the benefit, a sentence or two that explain it, and where the docs go on. */
defineProps<{
  title: string
  /** Words between backticks are code. */
  line?: string
  /** The page of the docs. The slot is for a section with other links. */
  more?: string
  /** Ends 'Learn more about' for a screen reader. */
  about?: string
}>()
</script>

<template>
  <div class="head">
    <div>
      <h2>{{ title }}</h2>
      <p v-if="line" class="line">
        <template v-for="(part, i) in line.split('`')" :key="i"
          ><code v-if="i % 2">{{ part }}</code><template v-else>{{ part }}</template></template
        >
      </p>
      <slot name="points" />
    </div>
    <p v-if="more || $slots.default" class="links">
      <slot
        ><a :href="more">Learn more<span class="visually-hidden"> about {{ about }}</span></a></slot
      >
    </p>
  </div>
</template>

<style scoped>
.head {
  display: flex;
  flex-wrap: wrap;
  align-items: end;
  justify-content: space-between;
  gap: 14px 40px;
}
.line {
  max-width: 40em;
  margin: 10px 0 0;
  color: var(--vp-c-text-2);
  font-size: 18px;
  line-height: 1.5;
  text-wrap: balance;
}
.line code {
  color: var(--vp-c-text-1);
  font-family: var(--vp-font-family-mono);
  font-size: 0.86em;
  white-space: nowrap;
}
.links {
  display: flex;
  flex-wrap: wrap;
  gap: 6px 24px;
  margin: 0;
}
</style>
