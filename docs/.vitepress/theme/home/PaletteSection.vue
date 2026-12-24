<script setup lang="ts">
import { onMounted, ref, watch } from 'vue'

import { SHADES } from '../../vunor/config'
import { arrived } from './live/theme'
import { data as defaults } from './palette.data'
import SectionHead from './SectionHead.vue'

import type { Scope } from '../../vunor/config'

const ROWS: Array<[scope: Scope, name: string]> = [
  ['primary', 'Main'],
  ['secondary', 'Second'],
  ['good', 'Success'],
  ['warn', 'Warning'],
  ['error', 'Error'],
  ['neutral', 'Page'],
  ['grey', 'Grey'],
]

function luminance(hex: string) {
  const [r, g, b] = [1, 3, 5]
    .map(i => Number.parseInt(hex.slice(i, i + 2), 16) / 255)
    .map(v => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}
/** The contrast of white text on a colour, by the WCAG formula. */
const onWhite = (hex: string) => 1.05 / (luminance(hex) + 0.05)

/** The shade of a filled button, for each role: from the build, then from the page itself. */
const fills = ref(Object.fromEntries(ROWS.map(([scope]) => [scope, defaults[`${scope}-600`]])))
function measure() {
  const style = getComputedStyle(document.documentElement)
  for (const [scope] of ROWS) {
    fills.value[scope] = style.getPropertyValue(`--c-${scope}-600`).trim() || fills.value[scope]
  }
}
onMounted(measure)
watch(arrived, measure)

/** Rounded down: 4.49 must not read as 4.5. */
const show = (ratio: number) => (Math.floor(ratio * 10) / 10).toFixed(1)
</script>

<template>
  <section class="band">
    <div class="inner">
      <SectionHead
        title="One colour becomes ten shades."
        line="Choose a colour for each role, such as main, success or error. Vunor makes the light and dark shades, spaced evenly for the eye: shade 500 looks about as bright in blue as in yellow."
        more="/guide/colors"
        about="colours"
      />
      <div class="palette show">
        <div class="row head">
          <span></span>
          <span class="shades"
            ><small v-for="shade in SHADES" :key="shade">{{ shade }}</small></span
          >
          <small class="sample">Text on a button</small>
        </div>
        <div v-for="[scope, name] in ROWS" :key="scope" class="row">
          <span class="role">{{ name }}<code>{{ scope }}</code></span>
          <span class="shades">
            <i
              v-for="shade in SHADES"
              :key="shade"
              :style="{ background: `var(--c-${scope}-${shade})` }"
            ></i>
          </span>
          <span class="sample" :style="{ background: `var(--c-${scope}-600)` }">
            {{ show(onWhite(fills[scope])) }} : 1
          </span>
        </div>
      </div>
      <p class="note">
        The numbers are measured here: the contrast of white text on shade 600, the colour of a
        filled button. 4.5 : 1 is the minimum of the accessibility standard WCAG AA.
      </p>
    </div>
  </section>
</template>

<style scoped>
.palette {
  display: grid;
  gap: 6px;
}
.row {
  display: grid;
  grid-template-columns: 130px minmax(0, 1fr) 116px;
  align-items: center;
  gap: 14px;
}
.role {
  display: grid;
  font-weight: 700;
  line-height: 1.25;
}
.role code {
  color: var(--vp-c-text-2);
  font-family: var(--vp-font-family-mono);
  font-size: 12.5px;
  font-weight: 500;
}
.shades {
  display: grid;
  grid-template-columns: repeat(10, 1fr);
  gap: 3px;
}
.shades i {
  height: 44px;
  transition: background-color 0.2s;
}
.shades i:first-child {
  border-radius: 10px 0 0 10px;
}
.shades i:last-child {
  border-radius: 0 10px 10px 0;
}
.head small {
  color: var(--vp-c-text-2);
  font-size: 12.5px;
  text-align: center;
}
span.sample {
  padding: 10px 6px;
  border-radius: 10px;
  color: #fff;
  font-size: 15px;
  font-weight: 700;
  line-height: 24px;
  text-align: center;
  white-space: nowrap;
}
.note {
  max-width: 46em;
  margin: 18px 0 0;
  color: var(--vp-c-text-2);
  font-size: 15px;
  line-height: 1.5;
}
@media (max-width: 639px) {
  .row {
    grid-template-columns: 74px minmax(0, 1fr) 66px;
    gap: 8px;
  }
  .role {
    font-size: 13.5px;
  }
  .role code {
    font-size: 11px;
  }
  .shades {
    gap: 1px;
  }
  .shades i {
    height: 38px;
  }
  .shades small {
    display: none;
  }
  span.sample {
    padding: 7px 2px;
    font-size: 13px;
  }
  .head small {
    font-size: 11px;
    line-height: 1.2;
  }
}
</style>
