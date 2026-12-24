<script setup lang="ts">
import { computed, ref, useId, watch } from 'vue'

import { contrast, ENOUGH, ratio } from '../home/live/contrast'
import SettingRow from './SettingRow.vue'
import { colors, isSet, read, set, toHex } from './state'

import type { ColorGroup } from './schema'

const props = defineProps<{ group: ColorGroup }>()
const id = useId()

const path = props.group.color.path
const color = computed(() => read(path) as string)
const changed = computed(() => [props.group.color, ...props.group.more].some(c => isSet(c.path)))

/** White text on the filled button of this colour. */
const onButton = computed(() => contrast('#ffffff', colors.value[`${props.group.scope}-600`]))

const tuning = ref(false)

const text = ref(color.value)
const wrong = ref(false)
watch(color, value => {
  text.value = value
  wrong.value = false
})
function write() {
  const hex = toHex(text.value.trim())
  wrong.value = !hex
  if (hex) {
    set(path, hex)
    text.value = hex
  }
}
</script>

<template>
  <div class="color" :class="{ changed }">
    <div class="line">
      <input
        type="color"
        :value="color"
        :aria-label="`${group.name}: choose a colour`"
        @input="set(path, ($event.target as HTMLInputElement).value)"
      />
      <div class="name">
        {{ group.name }}
        <span
          ><code>{{ group.scope }}</code
          ><button
            type="button"
            class="tune"
            :aria-expanded="tuning"
            :aria-controls="`${id}-tune`"
            @click="tuning = !tuning"
          >
            Fine-tune<span class="visually-hidden"> {{ group.name }}</span>
          </button></span
        >
      </div>
      <input
        v-model="text"
        type="text"
        class="hex"
        spellcheck="false"
        autocomplete="off"
        :aria-label="`${group.name}: colour as text`"
        :aria-invalid="wrong"
        :aria-describedby="wrong ? `${id}-wrong` : undefined"
        @change="write"
      />
    </div>
    <p v-if="wrong" :id="`${id}-wrong`" class="warn" role="alert">
      This is not a CSS colour without transparency.
    </p>
    <p v-if="onButton < ENOUGH" class="warn">
      White text on this button is hard to read: {{ ratio(onButton) }} : 1. It needs 4.5 : 1.
    </p>
    <div v-show="tuning" :id="`${id}-tune`" class="rows">
      <SettingRow v-for="control in group.more" :key="control.path" :control />
      <button v-if="isSet(path)" type="button" class="back" @click="set(path, undefined)">
        Back to {{ group.color.default }}
      </button>
    </div>
  </div>
</template>

<style scoped>
.color {
  display: grid;
  gap: 4px;
}
.line {
  display: grid;
  grid-template-columns: 44px minmax(0, 1fr) 92px;
  align-items: center;
  gap: 10px;
}
input[type='color'] {
  width: 44px;
  height: 36px;
  padding: 0;
  border-radius: 9px;
  background: none;
  cursor: pointer;
}
input[type='color']::-webkit-color-swatch-wrapper {
  padding: 0;
}
input[type='color']::-webkit-color-swatch {
  border: 0;
  border-radius: 9px;
  box-shadow: inset 0 0 0 1.5px rgb(0 0 0 / 0.18);
}
input[type='color']::-moz-color-swatch {
  border: 0;
  border-radius: 9px;
}
.name {
  display: grid;
  font-weight: 600;
  line-height: 1.25;
}
.name code {
  color: var(--vp-c-text-2);
  font-family: var(--vp-font-family-mono);
  font-size: 12.5px;
  font-weight: 400;
}
.hex {
  height: 34px;
  padding: 0 8px;
  border-radius: 7px;
  background: var(--vp-c-bg);
  color: var(--vp-c-text-1);
  font-family: var(--vp-font-family-mono);
  font-size: 13px;
  box-shadow: inset 0 0 0 1.5px var(--line);
}
.hex[aria-invalid='true'] {
  box-shadow: inset 0 0 0 2px var(--c-error-600);
}
.warn {
  margin: 0;
  padding: 6px 10px;
  border-radius: 8px;
  background: var(--c-warn-100);
  color: #000;
  font-size: 13.5px;
  line-height: 1.4;
}
.name > span {
  display: flex;
  align-items: baseline;
  gap: 10px;
}
.tune {
  color: var(--vp-c-text-2);
  font-size: 13px;
}
.tune::after {
  content: '';
  display: inline-block;
  width: 6px;
  height: 6px;
  margin: 0 3px 3px 6px;
  border: solid currentColor;
  border-width: 0 1.5px 1.5px 0;
  transform: rotate(45deg);
}
.tune[aria-expanded='true']::after {
  margin-bottom: 0;
  transform: rotate(225deg);
}
.tune:hover,
.changed .tune {
  color: var(--vp-c-brand-1);
}
.changed .tune {
  font-weight: 600;
}
.rows {
  display: grid;
  gap: 16px;
  margin-left: 21px;
  padding: 12px 0 12px 18px;
  border-left: 2px solid var(--line);
}
.back {
  justify-self: start;
  color: var(--vp-c-brand-1);
  font-size: 13.5px;
  font-weight: 600;
  text-decoration: underline;
  text-underline-offset: 3px;
}
</style>
