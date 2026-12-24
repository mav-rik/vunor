<script setup lang="ts">
const steps = ['$xxs', '$xs', '$s', '$m', '$l', '$xl', '$xxl']
const levels = [
  ['text-h2', 'Heading 2'],
  ['text-h3', 'Heading 3'],
  ['text-h4', 'Heading 4'],
  ['text-h5', 'Heading 5'],
  ['text-body', 'Body text'],
  ['text-caption', 'Caption'],
]
</script>

<template>
  <div class="flex flex-wrap items-center gap-$xl">
    <div class="scope-primary flex-[1.618_1_19em] min-w-0">
      <div class="flex items-end gap-$xs overflow-x-auto text-[1.2em] sm:text-[2em]">
        <div v-for="step in steps" :key="step" class="flex flex-col items-center gap-$xs min-w-0">
          <!-- Written out, so that UnoCSS finds them: size-$xxs size-$xs size-$s size-$m size-$l size-$xl size-$xxl -->
          <div class="bg-scope-color-500 rounded-r0" :class="`size-${step}`"></div>
          <code class="text-[0.65em] sm:text-[0.4em]">{{ step }}</code>
        </div>
      </div>
    </div>
    <div class="flex-[1_1_15em] min-w-0 flex flex-col gap-$s">
      <div v-for="[level, text] in levels" :key="level" class="flex items-baseline gap-$m">
        <span class="truncate" :class="level">{{ text }}</span>
        <code class="text-caption ml-auto">{{ level }}</code>
      </div>
    </div>
  </div>
</template>
