<script setup lang="ts">
import { useData } from 'vitepress'
import { computed, ref } from 'vue'

import AppDemo from '../../../demos/home/AppDemo.vue'
import CopyButton from './CopyButton.vue'
import { hue, withHue } from './live/hue'
import { apply, DEFAULTS, isDefault, presetCode, settings, useLiveTheme } from './live/theme'
import SectionHead from './SectionHead.vue'

import type { Scope } from '../../vunor/config'
import type { Settings } from './live/theme'

const { start } = useLiveTheme()
const { isDark } = useData()

type Look = Parameters<typeof apply>[0]
const LOOKS: Array<[name: string, look: Look]> = [
  ['Default', {}],
  [
    'Berry',
    { colors: { primary: '#c2185b', secondary: '#ffb300', neutral: '#b57fa0' }, radius: 1.1 },
  ],
  [
    'Forest',
    { colors: { primary: '#2e7d32', secondary: '#c0a030', neutral: '#7d9a6a' }, radius: 0.3 },
  ],
  [
    'Paper',
    {
      colors: { primary: '#8a4b22', secondary: '#4a7a8c', neutral: '#c8a060' },
      radius: 0.1,
      text: 17,
    },
  ],
  [
    'Compact',
    { colors: { primary: '#5b4be0' }, spacing: 1.35, radius: 0.35, control: 2.6, text: 14 },
  ],
]
const looksLike = (look: Look) =>
  Object.entries({ ...DEFAULTS, ...look }).every(([key, value]) =>
    key === 'colors'
      ? Object.entries({ ...DEFAULTS.colors, ...look.colors }).every(
          ([scope, color]) => settings.colors[scope as Scope] === color
        )
      : settings[key as keyof Settings] === value
  )

const ROLES: Array<[scope: Scope, name: string]> = [
  ['primary', 'Main'],
  ['secondary', 'Second'],
  ['good', 'Success'],
  ['warn', 'Warning'],
  ['error', 'Error'],
  ['neutral', 'Page'],
]
const role = ref<Scope>('primary')

const SLIDERS = [
  ['spacing', 'Spacing', 1.2, 2, 0.001, (v: number) => `× ${v}`],
  ['radius', 'Rounding', 0, 1.5, 0.001, (v: number) => `${v} em`],
  ['control', 'Height of buttons and fields', 2.6, 4, 0.1, (v: number) => `${v} em`],
  ['text', 'Text size', 13, 19, 1, (v: number) => `${v} px`],
] as const

const css = computed(() =>
  settings.text === DEFAULTS.text ? '' : `body {\n  font-size: ${settings.text}px;\n}`
)
</script>

<template>
  <section id="try">
    <div class="inner">
      <SectionHead
        title="Change the theme. The app follows."
        line="This small app is made of Vunor components. Move a slider: Vunor makes its styles again, here in your browser, and writes down the settings for you to copy."
      />
      <div class="try show" @pointerenter="start" @focusin="start">
        <div class="looks" role="group" aria-label="Ready looks">
          <button
            v-for="[name, look] in LOOKS"
            :key="name"
            type="button"
            :aria-pressed="looksLike(look)"
            @click="apply(look)"
          >
            <i
              :style="{
                '--one': look.colors?.primary ?? DEFAULTS.colors.primary,
                '--two': look.colors?.secondary ?? DEFAULTS.colors.secondary,
              }"
            ></i
            >{{ name }}
          </button>
        </div>
        <div class="controls">
          <fieldset class="roles">
            <legend>Colour</legend>
            <label v-for="[scope, name] in ROLES" :key="scope">
              <input v-model="role" type="radio" name="role" :value="scope" />
              <i :style="{ background: settings.colors[scope] }"></i>
              <span>{{ name }}<code>{{ scope }}</code></span>
            </label>
          </fieldset>
          <label class="knob hue">
            <span>Hue<code>{{ role }}</code></span>
            <input
              type="range"
              min="0"
              max="359"
              :value="hue(settings.colors[role])"
              @input="
                settings.colors[role] = withHue(
                  settings.colors[role],
                  +($event.target as HTMLInputElement).value
                )
              "
            />
          </label>
          <label class="exact">
            <span>Exact colour</span>
            <input v-model="settings.colors[role]" type="color" />
            <code>{{ settings.colors[role] }}</code>
          </label>

          <label v-for="[key, name, min, max, step, show] in SLIDERS" :key="key" class="knob">
            <span>{{ name }}<output>{{ show(settings[key]) }}</output></span>
            <input v-model.number="settings[key]" type="range" :min :max :step />
          </label>

          <div class="modes">
            <button type="button" role="switch" :aria-checked="isDark" @click="isDark = !isDark">
              <i></i>Dark mode
            </button>
            <button type="button" class="reset" :disabled="isDefault" @click="apply({})">
              Reset
            </button>
          </div>
        </div>

        <div class="vu demo"><AppDemo /></div>
        <div class="code night">
          <p class="file">uno.config.ts</p>
          <CopyButton :text="presetCode" about="the theme settings" />
          <pre><code>{{ presetCode }}</code></pre>
          <template v-if="css">
            <p class="file">your CSS</p>
            <pre><code>{{ css }}</code></pre>
          </template>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.try {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 20px 24px;
}
.demo {
  min-width: 0;
}
.controls {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  align-content: start;
  gap: 18px;
  padding: 20px;
  border-radius: 16px;
  background: var(--band);
  color: var(--vp-c-text-1);
  font-size: 14.5px;
  line-height: 1.4;
}
.looks {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}
.looks button {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 6px 12px 6px 7px;
  border-radius: 999px;
  background: var(--vp-c-bg);
  font-size: 14.5px;
  font-weight: 600;
  box-shadow: inset 0 0 0 1.5px var(--line);
}
.looks button:hover,
.looks button[aria-pressed='true'] {
  box-shadow: inset 0 0 0 2px var(--vp-c-brand-1);
}
.looks i {
  width: 20px;
  height: 20px;
  border-radius: 50%;
  background: linear-gradient(115deg, var(--one) 61.8%, var(--two) 61.8%);
}
.roles {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 4px 8px;
  margin: 0;
  padding: 0;
  border: 0;
}
.roles legend {
  padding: 0 0 8px;
  font-weight: 700;
}
.roles label {
  display: flex;
  align-items: center;
  gap: 7px;
  padding: 6px 8px;
  border-radius: 8px;
  cursor: pointer;
}
.roles label:has(:checked) {
  background: var(--vp-c-bg);
  box-shadow: inset 0 0 0 2px var(--vp-c-brand-1);
  font-weight: 600;
}
.roles label:has(:focus-visible) {
  outline: 2px solid var(--vp-c-brand-1);
  outline-offset: 2px;
}
.roles input {
  position: absolute;
  opacity: 0;
  pointer-events: none;
}
.roles i {
  flex: none;
  width: 16px;
  height: 16px;
  border-radius: 5px;
}
.roles span {
  display: grid;
  line-height: 1.25;
}
.controls code {
  color: var(--vp-c-text-2);
  font-family: var(--vp-font-family-mono);
  font-size: 12.5px;
  font-weight: 500;
}
.knob > span {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 6px;
  font-weight: 700;
}
output {
  flex: none;
  color: var(--vp-c-text-2);
  font-family: var(--vp-font-family-mono);
  font-size: 13px;
  font-weight: 500;
}
input[type='range'] {
  appearance: none;
  display: block;
  width: 100%;
  height: 24px;
  margin: 0;
  background: none;
  cursor: pointer;
}
input[type='range']::-webkit-slider-runnable-track {
  height: 8px;
  border-radius: 4px;
  background: var(--track, var(--line));
}
input[type='range']::-moz-range-track {
  height: 8px;
  border-radius: 4px;
  background: var(--track, var(--line));
}
input[type='range']::-webkit-slider-thumb {
  appearance: none;
  width: 22px;
  height: 22px;
  margin-top: -7px;
  border: 3px solid #fff;
  border-radius: 50%;
  background: var(--c-primary-600);
  box-shadow: 0 1px 5px rgba(0, 0, 0, 0.45);
}
input[type='range']::-moz-range-thumb {
  width: 16px;
  height: 16px;
  border: 3px solid #fff;
  border-radius: 50%;
  background: var(--c-primary-600);
  box-shadow: 0 1px 5px rgba(0, 0, 0, 0.45);
}
input:focus-visible {
  outline: 2px solid var(--vp-c-brand-1);
  outline-offset: 2px;
  border-radius: 6px;
}
.hue {
  --track: linear-gradient(
    90deg,
    hsl(0 75% 55%),
    hsl(60 75% 50%),
    hsl(120 60% 45%),
    hsl(180 70% 45%),
    hsl(240 75% 60%),
    hsl(300 70% 55%),
    hsl(360 75% 55%)
  );
}
.exact {
  display: flex;
  align-items: center;
  gap: 10px;
  font-weight: 700;
}
.exact input {
  width: 44px;
  height: 28px;
  margin-left: auto;
  padding: 0;
  border: 0;
  border-radius: 7px;
  background: none;
  cursor: pointer;
}
.exact code {
  width: 7.5ch;
  font-family: var(--vp-font-family-mono);
  font-size: 13px;
  font-weight: 500;
}
.modes {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}
.modes button {
  display: flex;
  align-items: center;
  gap: 10px;
  font-weight: 700;
}
.modes [role='switch'] i {
  position: relative;
  width: 40px;
  height: 24px;
  border-radius: 12px;
  background: var(--c-grey-500);
}
.modes [role='switch'] i::after {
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
.modes [aria-checked='true'] i {
  background: var(--c-primary-600);
}
.modes [aria-checked='true'] i::after {
  transform: translateX(16px);
}
.modes .reset {
  padding: 5px 12px;
  border-radius: 8px;
  box-shadow: inset 0 0 0 1.5px var(--line);
}
.modes .reset:disabled {
  color: var(--vp-c-text-2);
  cursor: default;
}

.code {
  position: relative;
  border-radius: 14px;
  background: var(--vp-c-bg);
}
.code .file {
  margin: 0;
  padding: 14px 18px 0;
  color: var(--vp-c-text-2);
  font-family: var(--vp-font-family-mono);
  font-size: 13px;
}
.code pre {
  padding-block: 8px 16px;
}
.code :deep(.copy) {
  position: absolute;
  top: 10px;
  right: 10px;
}

@media (min-width: 1000px) {
  .try {
    grid-template-columns: 300px minmax(0, 1fr);
    grid-template-rows: auto auto 1fr;
    align-items: start;
  }
  .looks {
    grid-column: span 2;
  }
  /* The controls stay in view next to a demo that grows. */
  .controls {
    grid-row: 2 / 4;
    position: sticky;
    top: calc(var(--vp-nav-height) + 16px);
  }
}
/* A small screen shows the app between the looks and the sliders. */
@media (max-width: 999px) {
  .controls {
    order: 1;
  }
  .code {
    order: 2;
  }
}
/* The controls need JavaScript: without it the app shows in the default theme. */
@media (scripting: none) {
  .looks,
  .controls {
    display: none;
  }
  .demo,
  .code {
    grid-column: 1 / -1;
  }
}
</style>
