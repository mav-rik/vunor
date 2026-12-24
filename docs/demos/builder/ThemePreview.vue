<script setup lang="ts">
import VuButton from '@vunor/vue/Button'
import VuCard from '@vunor/vue/Card'
import VuCardHeader from '@vunor/vue/CardHeader'
import VuCheckbox from '@vunor/vue/Checkbox'
import VuIcon from '@vunor/vue/Icon'
import VuInput from '@vunor/vue/Input'
import VuRadioGroup from '@vunor/vue/RadioGroup'
import VuSelect from '@vunor/vue/Select'
import VuSlider from '@vunor/vue/Slider'
import { computed, ref } from 'vue'

import { contrast, ratio } from '../../.vitepress/theme/home/live/contrast'
import AppDemo from '../home/AppDemo.vue'

/** Everything a theme changes, in one mode. The theme builder shows it in light and dark. */
const props = defineProps<{
  colors: Record<string, string>
  mode: 'light' | 'dark'
  /** `layers.reverseLight` or `layers.reverseDark`. */
  reverse?: boolean
}>()

const SCOPES = [
  ['primary', 'scope-primary', 'Main'],
  ['secondary', 'scope-secondary', 'Second'],
  ['good', 'scope-good', 'Success'],
  ['warn', 'scope-warn', 'Warning'],
  ['error', 'scope-error', 'Error'],
  ['neutral', 'scope-neutral', 'Page'],
  ['grey', 'scope-grey', 'Grey'],
]
const SHADES = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900]
const LOOKS = [
  ['c8-filled', 'Filled'],
  ['c8-light', 'Light'],
  ['c8-outlined', 'Outlined'],
  ['c8-flat', 'Flat'],
  ['c8-chrome', 'Chrome'],
]
const LAYERS = ['layer-0', 'layer-1', 'layer-2', 'layer-3', 'layer-4']
const SURFACES = ['surface-50', 'surface-100', 'surface-200', 'surface-700', 'surface-900']
const STYLES = [
  'text-h1',
  'text-h2',
  'text-h3',
  'text-h4',
  'text-h5',
  'text-h6',
  'text-subheading',
  'text-body-l',
  'text-body',
  'text-body-s',
  'text-callout',
  'text-label',
  'text-caption',
  'text-overline',
]
const GAPS = ['w-$xxs', 'w-$xs', 'w-$s', 'w-$m', 'w-$l', 'w-$xl', 'w-$xxl']
const HEIGHTS = [
  ['h-fingertip-xs', 'xs'],
  ['h-fingertip-s', 's'],
  ['h-fingertip-m', 'm'],
  ['h-fingertip-l', 'l'],
  ['h-fingertip-xl', 'xl'],
]
const RADII = ['rounded-r0', 'rounded-r1', 'rounded-r2', 'rounded-r3', 'rounded-r4']

const onWhite = (scope: string, shade: number) =>
  contrast('#ffffff', props.colors[`${scope}-${shade}`])

/** Accent text on each layer: shade 700 on the light ones, 300 on the dark ones. */
const accents = computed(() =>
  LAYERS.map((_, i) =>
    contrast(
      props.colors[props.mode === 'light' ? 'neutral-700' : 'neutral-300'],
      props.colors[`neutral-${props.mode}-${props.reverse ? 4 - i : i}`]
    )
  )
)

const text = ref('')
const mail = ref('not-an-address')
const plan = ref('Every month')
const news = ref(true)
const way = ref('Post')
const amount = ref([40])
</script>

<template>
  <div class="scope-neutral layer-1 flex flex-col gap-$xl p-$l">
    <div data-view="app"><AppDemo /></div>

    <div data-view="colours" class="flex flex-col gap-$s">
      <h2 class="text-h5 fw-$bold">Colours</h2>
      <p class="text-callout">
        The number is the contrast of white text on the shade. It is easy to read from 4.5.
      </p>
      <div class="flex flex-col gap-$xs">
        <div v-for="[scope, , name] in SCOPES" :key="scope" class="shades">
          <span class="text-callout">{{ name }}</span>
          <i
            v-for="shade in SHADES"
            :key="shade"
            :title="`${scope}-${shade}: ${colors[`${scope}-${shade}`]}`"
            :class="{ low: onWhite(scope, shade) < 4.5 }"
            :style="{ background: `var(--c-${scope}-${shade})` }"
            ><b>{{ ratio(onWhite(scope, shade)) }}</b
            ><small v-if="scope === 'primary'">{{ shade }}</small></i
          >
        </div>
      </div>
    </div>

    <div data-view="layers" class="flex flex-col gap-$s">
      <h2 class="text-h5 fw-$bold">Layers and surfaces</h2>
      <p class="text-callout">
        Layers are the grounds of pages and panels. The number is the contrast of accent text on
        them.
      </p>
      <div class="grid grid-cols-5 border rounded-base overflow-clip">
        <div v-for="(layer, i) in LAYERS" :key="layer" :class="layer" class="p-$s grid gap-$xs">
          <span class="text-caption">{{ layer }}</span>
          <strong class="text-current-hl" :class="{ weak: accents[i] < 4.5 }">{{
            ratio(accents[i])
          }}</strong>
        </div>
      </div>
      <div class="grid grid-cols-5 gap-$xs">
        <template v-for="[scope, cls] in SCOPES" :key="scope">
          <span
            v-for="surface in SURFACES"
            :key="surface"
            :class="[cls, surface]"
            class="rounded-base p-$xs text-caption text-center"
            >{{ surface.replace('surface-', '') }}</span
          >
        </template>
      </div>
    </div>

    <div data-view="buttons" class="flex flex-col gap-$s">
      <h2 class="text-h5 fw-$bold">Buttons</h2>
      <div class="grid grid-cols-5 gap-$xs">
        <template v-for="[scope, cls] in SCOPES" :key="scope">
          <button
            v-for="[look, name] in LOOKS"
            :key="look"
            type="button"
            :class="[cls, look]"
            class="btn min-w-0 px-$xs text-callout"
          >
            {{ name }}
          </button>
        </template>
      </div>
      <div class="flex flex-wrap gap-$s">
        <VuButton class="scope-primary c8-filled" icon="i--checkmark" label="With an icon" />
        <VuButton class="scope-primary c8-filled" disabled label="Disabled" />
      </div>
    </div>

    <div data-view="fields" class="flex flex-col gap-$m">
      <h2 class="text-h5 fw-$bold">Fields</h2>
      <div class="scope-primary layer-0 border rounded-base p-$m flex flex-col gap-$m">
        <VuInput v-model="text" label="Flat" />
        <VuInput v-model="text" label="Filled" design="filled" />
        <VuInput v-model="text" label="Round" design="round" />
        <VuInput v-model="mail" label="Email" design="filled" error="An address needs an @." />
        <VuSelect
          v-model="plan"
          label="Payment"
          design="filled"
          :items="['Every month', 'Every year']"
        />
        <VuCheckbox v-model="news" label="Send me the news" />
        <VuRadioGroup v-model="way" label="Send it by" label-visible :items="['Post', 'Bike']" />
        <VuSlider v-model="amount" label="Amount" display-value :min="0" :max="100" />
      </div>
    </div>

    <div data-view="cards" class="flex flex-col gap-$m">
      <h2 class="text-h5 fw-$bold">Cards</h2>
      <VuCard level="h3" rounded class="layer-0 border flex flex-col gap-$s">
        <VuCardHeader>A large card</VuCardHeader>
        <p>The room around the text grows with the heading.</p>
        <div class="flex gap-$s">
          <VuButton class="scope-primary c8-filled" label="Open" />
          <VuButton class="c8-flat" label="Later" />
        </div>
      </VuCard>
      <div class="grid grid-cols-2 gap-$m">
        <VuCard level="h6" rounded class="layer-0 border">
          <VuCardHeader>Small</VuCardHeader>
          <p class="text-callout">Room for a heading of size h6.</p>
        </VuCard>
        <VuCard level="h6" rounded dense class="scope-primary surface-100 border">
          <VuCardHeader>Dense</VuCardHeader>
          <p class="text-callout">Less room, on a surface.</p>
        </VuCard>
      </div>
      <div class="scope-good surface-100 rounded-base flex items-center gap-$s p-$s">
        <VuIcon name="i--checkmark" /><span class="text-callout">A message on a surface.</span>
      </div>
    </div>

    <div data-view="text" class="flex flex-col gap-$s">
      <h2 class="text-h5 fw-$bold">Text styles</h2>
      <div v-for="style in STYLES" :key="style" class="flex items-baseline gap-$m min-w-0">
        <code class="text-caption w-7em flex-none">{{ style.replace('text-', '') }}</code>
        <span :class="style" class="whitespace-nowrap overflow-clip min-w-0"
          >Fir <b class="fw-$bold">tree</b></span
        >
      </div>
    </div>

    <div data-view="sizes" class="flex flex-col gap-$m">
      <h2 class="text-h5 fw-$bold">Gaps, heights and rounding</h2>
      <div class="flex flex-col gap-$xs">
        <div v-for="gap in GAPS" :key="gap" class="flex items-center gap-$m">
          <code class="text-caption w-4em flex-none">{{ gap.replace('w-', '') }}</code>
          <i class="scope-primary bg-scope-color-500 h-$m rounded-r0" :class="gap"></i>
        </div>
      </div>
      <div class="grid grid-cols-5 items-end gap-$s">
        <span
          v-for="[height, name] in HEIGHTS"
          :key="height"
          class="scope-primary surface-100 rounded-base flex items-center justify-center"
          :class="height"
          >{{ name }}</span
        >
      </div>
      <div class="grid grid-cols-5 gap-$s">
        <span
          v-for="radius in RADII"
          :key="radius"
          class="scope-primary layer-0 border h-fingertip flex items-center justify-center text-callout"
          :class="radius"
          >{{ radius.replace('rounded-', '') }}</span
        >
      </div>
    </div>
  </div>
</template>

<style scoped>
.shades {
  display: grid;
  grid-template-columns: 4.6em repeat(10, minmax(0, 1fr));
  align-items: center;
  gap: 1px;
}
.shades i {
  display: grid;
  place-content: center;
  min-height: 34px;
  color: #fff;
  font-size: 11.5px;
  font-style: normal;
  line-height: 1.2;
  text-align: center;
}
.shades i.low {
  color: #000;
}
.shades b {
  font-weight: 600;
}
.shades small {
  font-size: 10.5px;
}
/* The line says it, and not the colour alone. */
.weak {
  text-decoration: underline wavy;
}
</style>
