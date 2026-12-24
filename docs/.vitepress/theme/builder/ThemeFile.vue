<script setup lang="ts">
import { computed, ref } from 'vue'

import CopyButton from '../home/CopyButton.vue'
import SectionHead from '../home/SectionHead.vue'
import { changes, open, toHex, values } from './state'
import { fromJson, toCode, toJson } from './theme'
import '../home/home.css'

const FILE = 'vunor.theme.json'
const USE = `import theme from './${FILE}' with { type: 'json' }

export default defineConfig({
  presets: [presetVunor(theme)],
  shortcuts: [vunorShortcuts()],
})`

const TABS = [
  ['json', 'JSON file'],
  ['code', 'TypeScript'],
] as const
type Tab = (typeof TABS)[number][0]
const tab = ref<Tab>('json')
const text = computed(() => (tab.value === 'json' ? toJson(values.value) : toCode(values.value)))

function step(event: KeyboardEvent) {
  tab.value = tab.value === 'json' ? 'code' : 'json'
  const list = event.currentTarget as HTMLElement
  list.querySelector<HTMLElement>(`#tab-${tab.value}`)?.focus()
}

function download() {
  const link = document.createElement('a')
  link.href = URL.createObjectURL(new Blob([toJson(values.value)], { type: 'application/json' }))
  link.download = FILE
  link.click()
  URL.revokeObjectURL(link.href)
}

const pasted = ref('')
const problems = ref<string[]>([])
const result = ref('')
/** Some settings came in: the problems are about the rest. */
const partly = ref(false)

function use(content: string, from: string) {
  const opened = fromJson(content, toHex)
  const count = Object.keys(opened.values).length
  problems.value = open(opened, from)
  partly.value = count > 0
  result.value =
    count > 0
      ? `Opened: ${count} ${count === 1 ? 'setting' : 'settings'}. Undo brings your theme back.`
      : problems.value.length > 0
        ? 'Nothing changed.'
        : 'This theme changes nothing: it has only the defaults of Vunor.'
}
async function choose(event: Event) {
  const field = event.target as HTMLInputElement
  const file = field.files?.[0]
  if (file) {
    pasted.value = await file.text()
    use(pasted.value, file.name)
  }
  // The same file again must also count as a change
  field.value = ''
}
</script>

<template>
  <div class="landing">
    <section id="theme-file" class="night-band night" tabindex="-1">
      <div class="inner">
        <SectionHead
          title="Take your theme with you."
          :line="
            changes > 0
              ? `The file holds only what you changed: ${changes} ${changes === 1 ? 'setting' : 'settings'}. Everything else keeps the defaults of Vunor.`
              : 'The file is empty until you change a setting: everything keeps the defaults of Vunor.'
          "
        />
        <div class="columns show">
          <div class="sheet">
            <div class="top">
              <div
                role="tablist"
                aria-label="Format"
                @keydown.left.prevent="step"
                @keydown.right.prevent="step"
              >
                <button
                  v-for="[name, title] in TABS"
                  :id="`tab-${name}`"
                  :key="name"
                  type="button"
                  role="tab"
                  :aria-selected="tab === name"
                  :tabindex="tab === name ? 0 : -1"
                  aria-controls="theme-text"
                  @click="tab = name"
                >
                  {{ title }}
                </button>
              </div>
              <CopyButton :text about="the theme" />
              <button v-if="tab === 'json'" type="button" class="download" @click="download">
                Download
              </button>
            </div>
            <p class="file">{{ tab === 'json' ? FILE : 'uno.config.ts' }}</p>
            <pre
              id="theme-text"
              role="tabpanel"
              tabindex="0"
              :aria-labelledby="`tab-${tab}`"
            ><code>{{ text }}</code></pre>
          </div>

          <div class="side">
            <div v-if="tab === 'json'">
              <h3>Use the file</h3>
              <p>Save it next to <code>uno.config.ts</code> and give it to the preset:</p>
              <div class="sheet">
                <p class="file">uno.config.ts</p>
                <pre><code>{{ USE }}</code></pre>
              </div>
              <p>
                Keep your other presets and shortcuts. Restart the dev server when the file changes.
                In Nuxt it is the same: <code>uno.config.ts</code> lies in the root folder.
              </p>
            </div>
            <div v-else>
              <h3>Use the code</h3>
              <p>
                Replace <code>presetVunor()</code> in your <code>uno.config.ts</code> with it. It
                gives the same theme as the file.
              </p>
            </div>

            <form @submit.prevent="use(pasted, 'your text')">
              <h3>Open a theme you made before</h3>
              <label for="pasted">Paste the JSON here, or choose the file:</label>
              <textarea id="pasted" v-model="pasted" rows="4" spellcheck="false"></textarea>
              <div class="actions">
                <button type="submit" :disabled="!pasted.trim()">Open</button>
                <label class="choose"
                  >Choose a file<input type="file" accept=".json,application/json" @change="choose"
                /></label>
              </div>
              <div role="status">
                <p v-if="result">{{ result }}</p>
                <template v-if="problems.length > 0">
                  <p v-if="partly">
                    <strong>{{
                      problems.length === 1
                        ? 'One thing was left out:'
                        : `${problems.length} things were left out:`
                    }}</strong>
                  </p>
                  <ul>
                    <li v-for="problem in problems" :key="problem">{{ problem }}</li>
                  </ul>
                </template>
              </div>
            </form>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>

<style scoped>
.night-band {
  background: var(--c-primary-dark-0);
  scroll-margin-top: calc(var(--builder-top) + var(--bar));
}
.night-band:focus {
  outline: none;
}
.columns {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  align-items: start;
  gap: 32px;
}
@media (min-width: 960px) {
  .columns {
    grid-template-columns: minmax(0, 6fr) minmax(0, 5fr);
    gap: 48px;
  }
}
.top {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
  padding: 12px 14px 0;
}
[role='tablist'] {
  display: flex;
  gap: 4px;
  margin-right: auto;
}
[role='tab'] {
  padding: 7px 12px;
  border-radius: 8px;
  color: var(--vp-c-text-2);
  font-size: 15px;
  font-weight: 600;
}
[role='tab'][aria-selected='true'] {
  color: var(--vp-c-text-1);
  box-shadow: inset 0 -3px 0 var(--c-secondary-300);
  border-radius: 8px 8px 0 0;
}
#theme-text {
  max-height: 560px;
  overflow: auto;
}
#theme-text:focus-visible,
textarea:focus-visible,
.choose:has(:focus-visible) {
  outline: 2px solid var(--vp-c-brand-1);
  outline-offset: 2px;
}
.side,
.side > * {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 12px;
}
.side {
  gap: 36px;
}
h3 {
  font-size: 20px;
  font-weight: 700;
}
.side p,
.side label {
  margin: 0;
  color: var(--vp-c-text-2);
  font-size: 16px;
  line-height: 1.5;
}
.side p > code {
  color: var(--vp-c-text-1);
  font-family: var(--vp-font-family-mono);
  font-size: 0.88em;
}
textarea {
  width: 100%;
  padding: 12px 14px;
  border-radius: 10px;
  background: var(--vp-c-bg);
  color: var(--vp-c-text-1);
  font-family: var(--vp-font-family-mono);
  font-size: 13.5px;
  line-height: 1.5;
  box-shadow: inset 0 0 0 1.5px var(--line);
}
.actions {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}
.actions button,
.download,
.side .choose {
  padding: 7px 14px;
  border-radius: 8px;
  color: var(--vp-c-text-1);
  font-size: 14px;
  font-weight: 700;
  line-height: 24px;
  box-shadow: inset 0 0 0 1.5px var(--vp-c-text-2);
  cursor: pointer;
}
.download {
  line-height: 20px;
}
.actions button:disabled {
  color: var(--vp-c-text-2);
  cursor: default;
}
.choose input {
  position: absolute;
  opacity: 0;
  width: 1px;
  height: 1px;
}
ul {
  margin: 8px 0 0;
  padding-left: 20px;
  list-style: disc;
  color: var(--vp-c-text-1);
  font-size: 15px;
  line-height: 1.5;
  overflow-wrap: anywhere;
}
</style>
