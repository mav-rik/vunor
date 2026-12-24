<script setup lang="ts">
import { useData } from 'vitepress'
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'

import ThemePreview from '../../../demos/builder/ThemePreview.vue'
import { useCompiler } from '../home/live/compiler'
import ColorRow from './ColorRow.vue'
import { randomTheme, READY } from './looks'
import {
  BASICS,
  COLOR_GROUPS,
  FONT,
  GROUPS,
  read as readFrom,
  TEXT_STYLES,
  textControls,
} from './schema'
import SettingRow from './SettingRow.vue'
import {
  canUndo,
  changes,
  colors,
  followLink,
  isSet,
  link,
  notice,
  read,
  replace,
  restore,
  undo,
  values,
} from './state'
import { toOptions } from './theme'
import ThemeFile from './ThemeFile.vue'

import type { Control, Values } from './schema'

const { isDark } = useData()

/* The preview */

const failure = ref('')
const { compile } = useCompiler(
  'preview',
  () => toOptions(values.value),
  answer => {
    failure.value = answer.error ?? ''
    if (answer.colors) colors.value = answer.colors
  }
)
watch(values, compile)

type Mode = 'light' | 'dark'
const shown = ref<Mode | 'both'>(
  window.innerWidth >= 1200 ? 'both' : isDark.value ? 'dark' : 'light'
)
const modes = computed<Mode[]>(() => (shown.value === 'both' ? ['light', 'dark'] : [shown.value]))

const VIEWS = [
  ['app', 'App'],
  ['colours', 'Colours'],
  ['layers', 'Layers'],
  ['buttons', 'Buttons'],
  ['fields', 'Fields'],
  ['cards', 'Cards'],
  ['text', 'Text'],
  ['sizes', 'Sizes'],
]
const go = (view: string) => {
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
  document
    .querySelector(`[data-view="${view}"]`)
    ?.scrollIntoView({ behavior: calm ? 'auto' : 'smooth' })
}

/** Menus and dialogs open at the end of the page: they take the mode of the preview they belong to. */
const touched = ref<Mode>('light')
let popups: MutationObserver | undefined

/* On a small screen one of the two shows */
const side = ref<'settings' | 'preview'>('settings')

/* The settings */

const same = (a: Values, b: Values) =>
  Object.keys(a).length === Object.keys(b).length &&
  Object.entries(a).every(([path, value]) => b[path] === value)

const style = ref('h1')
const count = (controls: Control[]) => controls.filter(control => isSet(control.path)).length
const styleCount = (name: string) => count(textControls(name))
const textCount = computed(
  () => count(FONT) + TEXT_STYLES.reduce((sum, name) => sum + styleCount(name), 0)
)

const copied = ref(false)
async function copyLink() {
  try {
    await navigator.clipboard.writeText(link())
    copied.value = true
    setTimeout(() => (copied.value = false), 1600)
  } catch {
    // The browser forbids it: the address bar takes the link
    history.replaceState(history.state, '', link())
    notice.value = 'The link is in the address bar.'
  }
}

/* A link to a theme can come with the page, or while the page is open */
const linkProblems = ref<string[]>([])
const follow = () => (linkProblems.value = followLink())

onMounted(() => {
  linkProblems.value = restore()
  compile()
  addEventListener('hashchange', follow)
  popups = new MutationObserver(records => {
    for (const node of records.flatMap(record => [...record.addedNodes])) {
      if (node instanceof HTMLElement) node.classList.add(touched.value === 'dark' ? 'dark' : 'sun')
    }
  })
  popups.observe(document.body, { childList: true })
})
onBeforeUnmount(() => {
  removeEventListener('hashchange', follow)
  popups?.disconnect()
})
</script>

<template>
  <div class="builder">
    <div class="bar">
      <div class="sides" role="group" aria-label="What to show">
        <button type="button" :aria-pressed="side === 'settings'" @click="side = 'settings'">
          Settings
        </button>
        <button type="button" :aria-pressed="side === 'preview'" @click="side = 'preview'">
          Preview
        </button>
      </div>
      <nav class="views" :class="{ away: side !== 'preview' }" aria-label="Parts of the preview">
        <button v-for="[view, name] in VIEWS" :key="view" type="button" @click="go(view)">
          {{ name }}
        </button>
      </nav>
      <div
        class="modes"
        :class="{ away: side !== 'preview' }"
        role="group"
        aria-label="Mode of the preview"
      >
        <button
          v-for="mode in ['light', 'dark', 'both'] as const"
          :key="mode"
          type="button"
          :class="mode"
          :aria-pressed="shown === mode"
          @click="shown = mode"
        >
          {{ mode }}
        </button>
      </div>
      <a href="#theme-file" class="get">Get the theme</a>
    </div>

    <div class="tool">
      <div class="settings" :class="{ away: side !== 'settings' }">
        <div class="steps">
          <button type="button" :disabled="!canUndo" @click="undo">Undo</button>
          <button type="button" :disabled="changes === 0" @click="replace({})">Reset</button>
          <button type="button" :disabled="changes === 0" @click="copyLink">
            {{ copied ? 'Copied' : 'Copy link' }}
          </button>
          <span class="visually-hidden" role="status">{{ copied ? 'Copied' : '' }}</span>
        </div>
        <div class="notices" role="status">
          <p v-if="notice" class="notice">{{ notice }}</p>
          <p v-for="problem in linkProblems" :key="problem" class="notice">{{ problem }}</p>
          <p v-if="failure" class="notice">
            Vunor refuses this combination, so the preview keeps the one before it. {{ failure }}
          </p>
        </div>

        <h2 class="part">Start from a look</h2>
        <div class="looks">
          <button
            v-for="[name, look] in READY"
            :key="name"
            type="button"
            :aria-pressed="same(values, look)"
            @click="replace(look)"
          >
            <i
              :style="{
                '--one': readFrom('palette.colors.primary.color', look) as string,
                '--two': readFrom('palette.colors.secondary.color', look) as string,
              }"
            ></i
            >{{ name }}
          </button>
          <button type="button" class="random" @click="replace(randomTheme())">Surprise me</button>
        </div>

        <h2 class="part">Colours</h2>
        <ColorRow v-for="group in COLOR_GROUPS" :key="group.scope" :group />

        <h2 class="part">Sizes</h2>
        <SettingRow v-for="control in BASICS" :key="control.path" :control />

        <h2 class="part">More settings</h2>
        <details v-for="group in GROUPS" :key="group.name" class="group">
          <summary>
            <span>{{ group.name }}<small>{{ group.about }}</small></span>
            <b v-if="count(group.controls)">{{ count(group.controls) }}</b>
          </summary>
          <div class="rows">
            <SettingRow v-for="control in group.controls" :key="control.path" :control />
          </div>
        </details>
        <details class="group">
          <summary>
            <span
              >Text styles<small>Size and weight of headings, labels and plain text.</small></span
            >
            <b v-if="textCount">{{ textCount }}</b>
          </summary>
          <div class="rows">
            <label class="choice"
              >Style
              <select v-model="style">
                <option v-for="name in TEXT_STYLES" :key="name" :value="name">
                  {{ name }}{{ styleCount(name) ? ` (${styleCount(name)} changed)` : '' }}
                </option>
              </select>
            </label>
            <SettingRow v-for="control in textControls(style)" :key="control.path" :control />
            <SettingRow v-for="control in FONT" :key="control.path" :control />
          </div>
        </details>
      </div>

      <div class="panes" :class="{ away: side !== 'preview' }">
        <div
          v-for="mode in modes"
          :key="mode"
          class="preview vu"
          :class="mode === 'dark' ? 'dark' : 'sun'"
          role="group"
          :aria-label="`Preview, ${mode}`"
          @pointerdown.capture="touched = mode"
          @focusin.capture="touched = mode"
        >
          <ThemePreview
            :colors
            :mode
            :reverse="
              read(mode === 'dark' ? 'layers.reverseDark' : 'layers.reverseLight') as boolean
            "
          />
        </div>
      </div>
    </div>

    <ThemeFile />
  </div>
</template>

<style scoped>
.builder {
  --bar: 57px;
  --band: var(--c-primary-50);
  --line: color-mix(in srgb, var(--vp-c-brand-1) 28%, transparent);

  color: var(--vp-c-text-1);
}
.dark .builder {
  --band: var(--c-primary-dark-1);
}
.builder :is(a, button):focus-visible {
  outline: 2px solid var(--vp-c-brand-1);
  outline-offset: 2px;
}
.bar {
  position: sticky;
  top: var(--builder-top);
  z-index: 20;
  display: flex;
  align-items: center;
  gap: 8px 20px;
  padding: 8px 24px;
  border-block: 1px solid var(--line);
  background: var(--vp-c-bg);
  font-size: 15px;
}
.bar button {
  padding: 5px 10px;
  border-radius: 8px;
  font-weight: 600;
}
.views {
  display: flex;
  gap: 2px;
  margin-right: auto;
  overflow-x: auto;
}
.views button {
  flex: none;
  color: var(--vp-c-text-2);
}
.views button:hover {
  color: var(--vp-c-text-1);
}
.modes,
.sides {
  display: flex;
  flex: none;
  padding: 3px;
  border-radius: 10px;
  background: var(--band);
}
.modes button {
  text-transform: capitalize;
}
[aria-pressed='true'] {
  background: var(--vp-c-bg);
  box-shadow: inset 0 0 0 1.5px var(--vp-c-brand-1);
}
.sides {
  display: none;
}
.get {
  flex: none;
  padding: 7px 16px;
  border-radius: 9px;
  background: var(--c-primary-600);
  color: #fff;
  font-weight: 700;
}
.get:hover {
  background: var(--c-primary-700);
}

.tool {
  display: grid;
  grid-template-columns: 380px minmax(0, 1fr);
  align-items: start;
}
.settings {
  position: sticky;
  top: calc(var(--builder-top) + var(--bar));
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  align-content: start;
  gap: 16px;
  max-height: calc(100vh - var(--builder-top) - var(--bar));
  padding: 18px 24px 32px;
  overflow-y: auto;
  background: var(--band);
  font-size: 14.5px;
  line-height: 1.4;
}
.panes {
  display: grid;
  grid-auto-flow: column;
  grid-auto-columns: minmax(0, 1fr);
  min-height: 100vh;
}
.preview {
  min-width: 0;
}
.preview :deep([data-view]) {
  scroll-margin-top: calc(var(--builder-top) + var(--bar) + 12px);
}
.steps {
  display: flex;
  gap: 8px;
}
.steps button {
  flex: 1;
  padding: 7px 8px;
  border-radius: 8px;
  background: var(--vp-c-bg);
  font-weight: 600;
  box-shadow: inset 0 0 0 1.5px var(--line);
}
.steps button:not(:disabled):hover,
.looks button:hover {
  box-shadow: inset 0 0 0 2px var(--vp-c-brand-1);
}
.steps button:disabled {
  background: none;
  color: var(--vp-c-text-2);
  cursor: default;
}
.notices:empty {
  margin-bottom: -16px;
}
.notice {
  margin: 0 0 8px;
  padding: 8px 12px;
  border-radius: 8px;
  background: var(--vp-c-bg);
  font-size: 14px;
  overflow-wrap: anywhere;
}
.part {
  margin-top: 8px;
  font-family: var(--font-display);
  font-size: 18px;
  font-weight: 750;
  font-stretch: 110%;
}
.looks {
  display: flex;
  flex-wrap: wrap;
  gap: 7px;
}
.looks button {
  display: flex;
  align-items: center;
  gap: 7px;
  padding: 5px 12px 5px 6px;
  border-radius: 999px;
  background: var(--vp-c-bg);
  font-weight: 600;
  box-shadow: inset 0 0 0 1.5px var(--line);
}
.looks button[aria-pressed='true'] {
  box-shadow: inset 0 0 0 2px var(--vp-c-brand-1);
}
.looks .random {
  padding-left: 12px;
}
.looks i {
  width: 20px;
  height: 20px;
  border-radius: 50%;
  background: linear-gradient(115deg, var(--one) 61.8%, var(--two) 61.8%);
}
.group {
  border-top: 1px solid var(--line);
  padding-top: 12px;
}
.group summary {
  display: flex;
  align-items: center;
  gap: 10px;
  font-weight: 600;
  list-style: none;
  cursor: pointer;
}
.group summary::-webkit-details-marker {
  display: none;
}
.group summary::before {
  content: '';
  flex: none;
  width: 8px;
  height: 8px;
  margin: 0 4px;
  border: solid var(--vp-c-brand-1);
  border-width: 0 2.5px 2.5px 0;
  transform: rotate(-45deg);
}
.group[open] summary::before {
  transform: rotate(45deg);
}
.group summary span {
  display: grid;
  margin-right: auto;
  font-size: 15.5px;
}
.group small {
  color: var(--vp-c-text-2);
  font-size: 13.5px;
  font-weight: 400;
}
.group b {
  min-width: 24px;
  padding: 2px 7px;
  border-radius: 12px;
  background: var(--c-primary-600);
  color: #fff;
  font-size: 13px;
  text-align: center;
}
.rows {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 18px;
  padding: 16px 0 6px;
}
.choice {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-weight: 600;
}
.choice select {
  height: 34px;
  padding: 0 10px;
  border-radius: 8px;
  background: var(--vp-c-bg);
  color: var(--vp-c-text-1);
  box-shadow: inset 0 0 0 1.5px var(--line);
}

.settings :deep(:is(input, select, summary):focus-visible) {
  outline: 2px solid var(--vp-c-brand-1);
  outline-offset: 2px;
}

@media (max-width: 1099px) {
  .tool {
    grid-template-columns: 340px minmax(0, 1fr);
  }
}
@media (max-width: 899px) {
  .bar {
    flex-wrap: wrap;
    padding: 8px 16px;
  }
  .builder:has(.views:not(.away)) {
    --bar: 106px;
  }
  .sides {
    display: flex;
    margin-right: auto;
  }
  .views {
    order: 1;
    margin-right: 0;
    flex: 1 1 0;
    min-width: 200px;
  }
  .modes {
    order: 2;
  }
  .modes .both {
    display: none;
  }
  .away {
    display: none;
  }
  .tool {
    grid-template-columns: minmax(0, 1fr);
  }
  .settings {
    position: static;
    max-height: none;
    padding: 18px 16px 32px;
  }
}
</style>
