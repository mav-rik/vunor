<script setup lang="ts">
import { computed, useId } from 'vue'

import { isSet, read, set, standard, values } from './state'
import { fit, inUnit, LENGTH, limits } from './theme'

import type { Control, NumberControl } from './schema'

/** One option of `presetVunor()`: its name in plain words, its own name, and what changes it. */
const props = defineProps<{ control: Control }>()
const id = useId()

const UNITS = ['em', 'rem', 'px']

const parts = computed(() => {
  const value = read(props.control.path)
  if (typeof value === 'number') return { size: value, unit: undefined }
  const [, size, unit] = LENGTH.exec(String(value)) ?? ['', '0', 'em']
  return { size: Number(size), unit }
})
const range = computed(() => {
  const { unit } = parts.value
  const [min, max] = limits(props.control, values.value).map(v => (unit ? inUnit(v, unit) : v))
  const step = unit ? (unit === 'px' ? 0.5 : 0.001) : (props.control as NumberControl).step
  return { min, max, step }
})
/** As many decimals as the step has. */
const shown = computed(() => {
  const { step } = range.value
  return Number(parts.value.size.toFixed(step < 0.01 ? 3 : 2))
})

function change(event: Event) {
  const field = event.target as HTMLInputElement
  // A plain text field: a number field writes 1,618 in some countries, but the file has 1.618
  const value = Number(field.value.trim().replace(',', '.') || Number.NaN)
  if (Number.isFinite(value)) {
    set(props.control.path, fit(props.control, value, values.value, parts.value.unit))
  }
  // Also when the value stays the same, after a number outside the limits
  if (field.type === 'text') field.value = String(shown.value)
}

function changeUnit(event: Event) {
  const unit = (event.target as HTMLSelectElement).value
  const size = (parts.value.size / inUnit(1, parts.value.unit!)) * inUnit(1, unit)
  set(props.control.path, fit(props.control, size, values.value, unit))
}

const shownDefault = computed(() => {
  const value = standard(props.control.path)
  return typeof value === 'number' ? Number(value.toFixed(3)) : value
})
</script>

<template>
  <div class="row" :class="[control.kind, { changed: isSet(control.path) }]">
    <div class="names">
      <label :for="id">{{ control.label }}</label>
      <code>{{
        control.path.replace(/^palette\.(mainPalette|layerPalette|colors\.\w+)\./, '')
      }}</code>
    </div>
    <template v-if="control.kind === 'switch'">
      <input
        :id
        type="checkbox"
        role="switch"
        :checked="read(control.path) as boolean"
        :aria-describedby="control.hint ? `${id}-hint` : undefined"
        @change="set(control.path, ($event.target as HTMLInputElement).checked)"
      />
    </template>
    <template v-else>
      <span class="exact">
        <input
          type="text"
          inputmode="decimal"
          autocomplete="off"
          :aria-label="`${control.label}, exact value`"
          :value="shown"
          @change="change"
        />
        <select
          v-if="parts.unit"
          :aria-label="`Unit of: ${control.label}`"
          :value="parts.unit"
          @change="changeUnit"
        >
          <option v-for="unit in UNITS" :key="unit">{{ unit }}</option>
        </select>
      </span>
      <input
        :id
        type="range"
        class="dial"
        :min="range.min"
        :max="range.max"
        :step="range.step"
        :value="parts.size"
        :aria-describedby="control.hint ? `${id}-hint` : undefined"
        @input="change"
      />
    </template>
    <p v-if="control.hint" :id="`${id}-hint`" class="hint">{{ control.hint }}</p>
    <button
      v-if="isSet(control.path)"
      type="button"
      class="back"
      @click="set(control.path, undefined)"
    >
      Back to {{ shownDefault }}<span class="visually-hidden">: {{ control.label }}</span>
    </button>
  </div>
</template>

<style scoped>
.row {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  align-items: center;
  gap: 2px 10px;
}
.names {
  display: grid;
  min-width: 0;
  line-height: 1.3;
}
label {
  font-weight: 600;
}
.changed label::after {
  content: '';
  display: inline-block;
  width: 7px;
  height: 7px;
  margin-left: 6px;
  border-radius: 50%;
  background: var(--c-secondary-300);
  box-shadow: 0 0 0 1px var(--c-secondary-600);
  vertical-align: 2px;
}
code {
  color: var(--vp-c-text-2);
  font-family: var(--vp-font-family-mono);
  font-size: 12.5px;
  overflow-wrap: anywhere;
}
.exact {
  display: flex;
  gap: 4px;
}
.exact :is(input, select) {
  height: 30px;
  border-radius: 7px;
  background: var(--vp-c-bg);
  color: var(--vp-c-text-1);
  font-family: var(--vp-font-family-mono);
  font-size: 13px;
  box-shadow: inset 0 0 0 1.5px var(--line);
}
.exact input {
  width: 66px;
  padding: 0 8px;
  text-align: right;
}
.exact select {
  padding: 0 4px;
}
input[type='range'],
.hint {
  grid-column: 1 / -1;
}
[role='switch'] {
  position: relative;
  appearance: none;
  width: 40px;
  height: 24px;
  border-radius: 12px;
  background: var(--c-grey-500);
  cursor: pointer;
}
[role='switch']::before {
  content: '';
  position: absolute;
  top: 3px;
  left: 3px;
  width: 18px;
  height: 18px;
  border-radius: 50%;
  background: #fff;
  transition: transform 0.2s;
}
[role='switch']:checked {
  background: var(--c-primary-600);
}
[role='switch']:checked::before {
  transform: translateX(16px);
}
.back {
  grid-column: 1 / -1;
  justify-self: start;
}
.hint {
  margin: 0;
  color: var(--vp-c-text-2);
  font-size: 13.5px;
  line-height: 1.4;
}
.back {
  color: var(--vp-c-brand-1);
  font-size: 13.5px;
  font-weight: 600;
  text-decoration: underline;
  text-underline-offset: 3px;
}
</style>
