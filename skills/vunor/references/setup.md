# Setup — Vunor

Installation of `vunor` (theme) and `@vunor/vue` (components), wiring for Vite and Nuxt, package exports, and `presetVunor()` option summary.

## Install

```bash
# theme only, any framework
pnpm add vunor unocss

# with the Vue components
pnpm add @vunor/vue vunor vue unocss reka-ui
```

| Peer dependency             | Range           | Of                      | Required                                        |
| --------------------------- | --------------- | ----------------------- | ----------------------------------------------- |
| `unocss`                    | `^66.2.1`       | `vunor`, `@vunor/vue`   | yes                                             |
| `vunor`                     | the same version | `@vunor/vue`           | yes                                             |
| `vue`                       | `^3.5.0`        | `@vunor/vue`            | yes                                             |
| `reka-ui`                   | `^2.8.0`        | `@vunor/vue`            | yes                                             |
| `@nuxt/kit`, `@nuxt/schema` | `>=3`           | `@vunor/vue`            | only for `@vunor/vue/nuxt` (Nuxt provides them) |

The app provides the peers, so it has one copy of each (npm and pnpm install missing peers automatically). `vue-router` is not a dependency: `<VuButton :to>` renders through the `RouterLink` the app registers with `app.use(router)`.

> **SSR: pin a single Vue version workspace-wide.** `@vunor/vue` and `reka-ui` declare `vue` as a peer. pnpm is happy to satisfy a peer with a Vue minor different from the one your consumer app pins — and the two copies produce different VNode proxies. Under SSR (`createSSRApp`) the mismatch surfaces as a cryptic proxy crash like `'set' on proxy: trap returned falsish for property 'style'` — the message never names Vue, so the diagnosis is the slow part. Pin once in your root `package.json`:
>
> ```json
> {
>   "pnpm": {
>     "overrides": {
>       "vue": "$vue",
>       "@vue/runtime-core": "$vue",
>       "@vue/runtime-dom": "$vue",
>       "@vue/shared": "$vue"
>     }
>   }
> }
> ```
>
> (`$vue` resolves to whatever the consumer pins in `dependencies`.) SPA builds often tolerate the dual-copy state because VNodes don't cross a serialization boundary, but reactivity can still break across instances — pin once regardless of SPA vs SSR.

## Theme only

`uno.config.ts` as below without `presetVunorVue()`, the `UnoCSS()` Vite plugin (or another UnoCSS integration), and `import 'virtual:uno.css'` in the entry file. Nothing else.

## Vue 3 + Vite

```bash
pnpm add @unocss/reset
pnpm add -D unplugin-vue-components
```

Three files. Each does one job:

### `uno.config.ts` — register the presets and shortcuts

```ts
import { presetVunorVue } from '@vunor/vue/preset'
import { defineConfig } from 'unocss'
import { presetVunor, vunorShortcuts } from 'vunor/theme'

export default defineConfig({
  presets: [
    presetVunor({
      // optional palette tuning — see references/theme.md
      palette: { colors: { primary: '#6B4EFF' } },
    }),
    presetVunorVue(), // required with the components
  ],
  shortcuts: [vunorShortcuts()],   // register Vunor's component shortcuts
})
```

`vunorShortcuts()` returns a flat `Record<string, string>` of every Vunor shortcut (c8, i8, btn, card, dialog, etc.) merged and stringified. Pass an override object to customize: `vunorShortcuts(myOverrides)` — see [shortcuts.md](shortcuts.md).

`presetVunorVue()` adds the CSS classes of the components the app uses, because UnoCSS does not scan the compiled components.

| # | Rule |
|---|------|
| 1 | Without `presetVunorVue()` there is no error: the components render with part of their CSS missing. Check it first when components look unstyled. |
| 2 | It finds a component by its tag `<VuButton` or by its import path `'@vunor/vue/Button'` (any local name). The kebab-case tag `<vu-button>` is **not** found. |
| 3 | It sees only files UnoCSS scans: `.vue`, `.jsx`, `.tsx`, `.html`, … by default, **not** `.ts` / `.js`. |
| 4 | For a component used in another way (registered globally in `main.ts` under your own name, resolved from a string): `safelist: getComponentClasses('Button', 'Card')`, from `@vunor/vue/preset`. |
| 5 | It does not add icons. See [Default icons](#default-icons). |

### `vite.config.ts` — auto-import `<VuFoo>` components

```ts
import vue from '@vitejs/plugin-vue'
import { defineConfig } from 'vite'
import UnoCSS from 'unocss/vite'
import Components from 'unplugin-vue-components/vite'
import { VunorVueResolver } from '@vunor/vue/vite'

export default defineConfig({
  plugins: [
    vue(),
    UnoCSS(),
    Components({ resolvers: [VunorVueResolver] }),
  ],
})
```

`VunorVueResolver` maps `<VuButton>` in templates → `import VuButton from '@vunor/vue/Button'`. Without it, components must be imported manually:

```ts
import VuButton from '@vunor/vue/Button'
import VuCard from '@vunor/vue/Card'
import VuInput from '@vunor/vue/Input'
```

### `main.ts` — load reset and UnoCSS virtual stylesheet

```ts
import '@unocss/reset/tailwind.css'
import 'virtual:uno.css'
import { createApp } from 'vue'
import App from './App.vue'

createApp(App).mount('#app')
```

## Nuxt

Install `@unocss/nuxt` too.

```ts
// nuxt.config.ts
export default defineNuxtConfig({
  modules: ['@vunor/vue/nuxt', '@unocss/nuxt'],
  // uno.config.ts is the same as with Vite, presetVunorVue() included
})

// To restrict which Vu* components get registered:
//   vunor: { components: ['Button', 'Input', 'Card'] }
// or to skip auto-registration:
//   vunor: { components: false }
```

The Nuxt module auto-registers every `Vu*` component.

## Default icons

Icon props (`icon`, `iconPrepend`, …) take any UnoCSS icon class; this needs `presetIcons()` from `unocss` and an icon set such as `@iconify-json/mdi`. Some components also render icons of their own under classes that start with `i--`. The package does not ship them: without a mapping those icons (dropdown arrows, the checkbox mark, the dialog X) are blank. Map them in `uno.config.ts`:

```ts
import { presetVunorVue } from '@vunor/vue/preset'
import { defineConfig, presetIcons } from 'unocss'
import { presetVunor, vunorShortcuts } from 'vunor/theme'

const icons = {
  'i--calendar': 'i-mdi-calendar',                      // DatePicker
  'i--checkmark': 'i-mdi-check',                        // Checkbox
  'i--dash': 'i-mdi-minus',                             // Checkbox, indeterminate
  'i--chevron-down': 'i-mdi-chevron-down',              // Select, Combobox
  'i--chevron-up': 'i-mdi-chevron-up',                  // Select
  'i--chevron-left': 'i-mdi-chevron-left',              // Calendar, DatePicker, Pagination
  'i--chevron-right': 'i-mdi-chevron-right',            // Calendar, DatePicker, Pagination
  'i--chevron-left-2': 'i-mdi-chevron-double-left',     // Pagination
  'i--chevron-right-2': 'i-mdi-chevron-double-right',   // Pagination
  'i--clear': 'i-mdi-close',                            // Combobox
  'i--close': 'i-mdi-close',                            // Dialog
  'i--more-vert': 'i-mdi-dots-vertical',                // Popover, default trigger
  'i--search': 'i-mdi-magnify',                         // Menu, Combobox
}

export default defineConfig({
  presets: [presetVunor(), presetVunorVue(), presetIcons()],
  shortcuts: [vunorShortcuts(), icons],
  safelist: Object.keys(icons), // required: the names occur only in the compiled components
})
```

## Package exports

| Path | Provides |
|------|----------|
| `vunor/theme` | `presetVunor`, `vunorShortcuts`, `defineShortcuts`, `mergeVunorShortcuts`, `replaceShortcut`, `toUnoShortcut`, type exports (`TVunorPresetOptions`, `TVunorPaletteOptions`, `TVunorPaletteColor`, `TVunorMainPaletteAdvanced`, `TVunorLayerPaletteAdvanced`, `TVunorSurfaceConfig`, `TVunorTheme`, `TVunorShortcut`), variant keys `whenHover`, `whenHoverIdle`, `whenCanHover`, `whenEnabled`, `whenDisabled` |
| `vunor/palette` | `generatePalette(paletteOptions)`, `colorToRgbWithOpacity`, `MIN_LIGHT_END`: the palette calculation without UnoCSS, for example for a theme preview in the browser |
| `@vunor/vue` | `useAppToasts`; composables for custom inputs and cards: `useInputPi`, `useInputProps`, `useInputBaseProps`, `useInputDataAttrs`, `useHtmlInputAttrs`, `useCardPI` |
| `@vunor/vue/preset` | `presetVunorVue`, `getComponentClasses`, `componentClasses` |
| `@vunor/vue/utils` | `useProvideInject` (build typed provide/inject pairs), `mergeCssClasses` |
| `@vunor/vue/vite` | `VunorVueResolver` for `unplugin-vue-components` |
| `@vunor/vue/nuxt` | Nuxt module that registers all `Vu*` components |
| `@vunor/vue/{Name}` | One component as the default export. Names: `AppLayout`, `AppToasts`, `Button`, `ButtonBase`, `Calendar`, `Card`, `CardHeader`, `CardInner`, `Checkbox`, `Combobox`, `DatePicker`, `DatePickerBase`, `DatePickerInner`, `DatePickerPopup`, `DevTools`, `DelayedSwitch`, `Dialog`, `Icon`, `Input`, `InputBase`, `Label`, `InnerLoading`, `LoadingIndicator`, `Menu`, `MenuItem`, `OverflowContainer`, `Pagination`, `Popover`, `ProgressBar`, `RadioGroup`, `Select`, `SelectBase`, `Slider`, `Tabs` |

`vunor` has no root export: import from `vunor/theme`. Both packages are ES modules; `require()` loads every path but the components on Node 20.19, 22.12 or later (TypeScript: `module: nodenext`).

## `presetVunor()` options

All optional; defaults shown.

```ts
presetVunor({
  // Spacing scale base (golden ratio); spacing tokens compute as base^n
  spacingFactor: 1.618,

  // Font height correction (so text-mt-* / text-mb-* land on real glyphs).
  // 1 means font fills the em box; lower values reflect that real fonts
  // render shorter than 1em. Tune per font family.
  actualFontHeightFactor: 1,
  actualFontHeightTopBottomRatio: 0.52,

  // Multipliers used when card-{level} computes --card-spacing
  cardSpacingFactor: { regular: 1, dense: 0.6 },

  // Per-typography overrides — see typography.md
  typography: { /* h1: { size: 4, weight: 300, … }, body: { … } */ },

  // Whether layer-0..4 scale dark/light differently
  layers: { reverseDark: false, reverseLight: false },

  // Touch-target sizes used by fingertip-{xs|s|m|l|xl}
  fingertip: {
    xs: '1.854em',  // m / 1.618
    s:  '2.358em',  // m / √1.618
    m:  '3em',      // standard ~48px
    l:  '3.5em',
    xl: '4em',
  },

  // Default border-radius for `rounded-base` and computed radii
  baseRadius: '0.618em',  // 1 / golden-ratio

  // Opacity of the default border colour (`border` with no colour class)
  borderOpacity: 0.25,

  // Animation durations + keyframes (used by Dialog, Toasts, ProgressBar, …)
  animation: { durations: { /*…*/ }, keyframes: { /*…*/ } },

  // Page-level element styles: body / figcaption / h1–h6 typography (incl. a
  // level's `font` / `css`) and scrollbars. false = classes and theme only —
  // see theme.md
  baseStyles: true,

  // Palette generation — see references/theme.md
  palette: {
    colors: { primary: '…', secondary: '…', good: '…', warn: '…',
              error: '…', grey: '…', neutral: '…' },
    lightest: 0.97,
    darkest: 0.24,
    layersDepth: 0.08,
    flatness: 1,
    mainPalette: { /* fine-tune the 50–900 scale */ },
    layerPalette: { /* fine-tune layers 0–4 */ },
    surfaces: { /* override or add surface-* presets */ },
  },
})
```

For everything under `palette`, see [theme.md](theme.md).

## Verification

After setup, the following should all work:

```html
<div class="scope-primary layer-0">           <!-- page bg via primary scope -->
  <button class="c8-filled">click</button>     <!-- filled primary button -->
  <div class="surface-100">colored block</div>
  <p class="text-h1 text-mb-$m">heading</p>    <!-- font-corrected margin -->
</div>
```

If colors are missing, the most likely cause is no scope on an ancestor; preflights install `scope-neutral` on `:root`, but tooltips/toasts that portal outside `<html>` should still see it.

## Common pitfalls

- **Not loading `virtual:uno.css`** — without it UnoCSS emits no styles. Confirm `import 'virtual:uno.css'` is in your entry file (Nuxt's UnoCSS module does this for you).
- **Components with missing styles** — `presetVunorVue()` is not in `presets`, or it cannot see the component: see [the rules](#unoconfigts--register-the-presets-and-shortcuts).
- **Mixing versions** — `vunor` and `@vunor/vue` must have the same version. Both need UnoCSS ^66; the components need Reka UI ^2.
- **Importing components from the root** — `@vunor/vue` exports only composables. Components come from `@vunor/vue/{Name}`, one import each, which also keeps the bundle small.
