---
name: vunor
description: >-
  Use when working with Vunor: the UnoCSS design system `vunor` (any framework) and its
  Vue 3 component library `@vunor/vue`. Covers presetVunor, presetVunorVue,
  vunorShortcuts/defineShortcuts/mergeVunorShortcuts/replaceShortcut,
  VunorVueResolver, Nuxt module, Vu-prefixed components, semantic UnoCSS classes
  (scope-*, layer-*, surface-*, current-*, c8-*, i8-*, card, fingertip, spacing,
  typography), public composition primitives (btn, menu-item, popup-card, i8-bare,
  disabled-soft, press), hover gating (whenHover), breakpoint keys, palette/theme tuning, and shortcut override patterns. Imports:
  vunor/theme, vunor/palette, @vunor/vue, @vunor/vue/preset, @vunor/vue/vite,
  @vunor/vue/nuxt, @vunor/vue/utils, @vunor/vue/Button and other components.
---

# Vunor

Vunor is two packages, released together with the same version number:

| Package | What it is | Install when |
|---------|------------|--------------|
| `vunor` | The UnoCSS preset `presetVunor` and the shortcuts: palette, typography, spacing, layers, `c8-*` / `i8-*` / `card` classes. Works with any framework. | Always |
| `@vunor/vue` | 30+ Vue 3 components (`<VuButton>`, …) built on Reka UI and styled only through `vunor` classes. | The app uses `<Vu…>` components |

Check the app's `package.json` first. Without `@vunor/vue`, do not write `<Vu…>` tags: put the same classes on plain elements (`<button class="scope-primary c8-filled btn">`). With `@vunor/vue`, `uno.config.ts` **must** have `presetVunorVue()`: without it nothing fails, but the components lose part of their CSS.

## Mental model

Three layers stack on top of each other. Read top-down to understand any class:

```
SEMANTIC CLASSES        scope-primary, layer-0, surface-100, c8-filled, i8-filled, card
   ↓ expand to (UnoCSS shortcuts, merged by name from defineShortcuts() objects)
LOW-LEVEL UTILITIES     bg-current, current-bg-scope-color-500, h-fingertip, p-$m
   ↓ resolve to (UnoCSS rules from presetVunor)
CSS CUSTOM PROPERTIES   --scope-color-500, --current-bg, --v-fingertip, --card-spacing
```

**Everything that paints, sizes, or themes flows through CSS variables.** Set `scope-primary` once high in the tree → every descendant `bg-current`, `c8-filled`, `surface-100` etc. picks up the primary palette. Change `scope-error` on a subtree → that subtree turns red, no other classes change.

## Required foundation: scope

`scope-{name}` declares which palette is active for a subtree. **Without an active scope, the color-aware classes have no values to render.** Vunor preflights install `scope-neutral` on `:root` automatically, so things work out of the box and incidental UI (default borders, layer backgrounds, idle text/icons) reads as a calm neutral.

**The recommended pattern is to keep `scope-neutral` as the page default and *only* opt into a stronger scope on accent elements:**

- Brand-colored interactive elements (primary buttons, focused inputs, active tabs, brand banners) → `scope-primary` (or `scope-secondary` for an alternate accent).
- State-bearing elements (error inputs, destructive buttons, validation messages) → `scope-error`. For warnings → `scope-warn`. For success → `scope-good`.

That way the page chrome stays neutral and the eye is drawn to the elements that genuinely need attention.

```html
<!-- Page-level scope is neutral (preflight default — no explicit class needed) -->
<body class="layer-0">
  <header>…</header>

  <!-- Brand accent: only the button opts into primary -->
  <button class="scope-primary c8-filled">Save</button>

  <!-- State change: same input, different scope = different visual weight -->
  <VuInput v-model="email" :error="emailError" />
  <!-- VuInput auto-applies scope-error internally when :error is set -->

  <!-- Destructive action: opt into error scope explicitly -->
  <button class="scope-error c8-flat">Delete account</button>
</body>
```

Valid names: `primary`, `secondary`, `good`, `warn`, `error`, `grey`, `neutral`.

## Quick start

```ts
// uno.config.ts
import { presetVunorVue } from '@vunor/vue/preset' // only with @vunor/vue
import { defineConfig } from 'unocss'
import { presetVunor, vunorShortcuts } from 'vunor/theme'

export default defineConfig({
  presets: [
    presetVunor({ palette: { colors: { primary: '#6B4EFF' } } }),
    presetVunorVue(), // only with @vunor/vue, and required there
  ],
  shortcuts: [vunorShortcuts()],
})
```

```ts
// vite.config.ts — add VunorVueResolver for auto-import of <VuFoo>
import Components from 'unplugin-vue-components/vite'
import { VunorVueResolver } from '@vunor/vue/vite'
plugins: [vue(), UnoCSS(), Components({ resolvers: [VunorVueResolver] })]

// OR, for Nuxt 3
modules: ['@vunor/vue/nuxt', '@unocss/nuxt']
```

```html
<!-- App.vue -->
<html class="scope-primary">
  <body class="layer-0">
    <VuCard level="h3">
      <VuCardHeader>Hello</VuCardHeader>
      <VuButton class="c8-filled">Save</VuButton>
    </VuCard>
  </body>
</html>
```

See [references/setup.md](references/setup.md) for the full setup.

## How to use this skill

Load only the reference file you need. Each file is self-contained.

| File | Load when... |
|------|--------------|
| [references/setup.md](references/setup.md) | Installing `vunor` or `@vunor/vue`, configuring Vite or Nuxt, looking up an import path, components rendering with missing styles or icons |
| [references/colors.md](references/colors.md) | Using `scope-*`, `layer-*`, `surface-*`, `current-*`, `bg-current`; understanding light/dark behavior |
| [references/theme.md](references/theme.md) | Tuning palette (vividness, saturation, flatness, layersDepth, lightest/darkest, an off-white / "paper" light-mode page via `layerPalette.lightEnd`), defining custom surfaces, configuring fingertip, baseRadius, default border opacity (`borderOpacity`), typography, animations; turning off page-level base styles (`baseStyles: false`) |
| [references/typography.md](references/typography.md) | Choosing typography utilities, using golden-ratio spacing tokens, applying `text-mt-*` / `text-mb-*` margin correction, sizing touch targets with `fingertip-*` |
| [references/cards.md](references/cards.md) | Building cards: `<VuCard>`, `card` shortcut, `card-{level}` rule, `--card-spacing`, density, rounded corners, header levels |
| [references/shortcuts.md](references/shortcuts.md) | Customizing or overriding component styles, understanding c8 (clickable) and i8 (input) systems, using `defineShortcuts` / `mergeVunorShortcuts` / `vunorShortcuts` |
| [references/rules.md](references/rules.md) | Looking up a specific UnoCSS rule pattern provided by Vunor (`scope-*`, `current-*`, `card-*`, `fingertip-*`, `i8-*`, `icon-*`, `text-m*-*`) |
| [references/components.md](references/components.md) | Using non-form components: VuCard, VuButton, VuDialog, VuTabs, VuMenu, VuPopover, VuAppLayout, VuAppToasts, VuIcon, VuLoadingIndicator, VuPagination, VuProgressBar |
| [references/forms.md](references/forms.md) | Using form components: VuInput, VuSelect, VuCombobox, VuCheckbox, VuRadioGroup, VuSlider, VuDatePicker |

## Quick reference

```ts
// Preset & shortcuts
import { presetVunor, vunorShortcuts, defineShortcuts,
         mergeVunorShortcuts, replaceShortcut, toUnoShortcut } from 'vunor/theme'
// Variant-prefix keys: shared disabled definition, hover gated to hover-capable devices
import { whenEnabled, whenDisabled, whenHover, whenHoverIdle,
         whenCanHover } from 'vunor/theme'
import type { TVunorPresetOptions, TVunorPaletteOptions, TVunorPaletteColor,
              TVunorMainPaletteAdvanced, TVunorLayerPaletteAdvanced,
              TVunorSurfaceConfig, TVunorTheme,
              TVunorShortcut } from 'vunor/theme'

// Palette calculation without UnoCSS (also runs in the browser)
import { generatePalette, colorToRgbWithOpacity } from 'vunor/palette'

// ---- @vunor/vue ----
// UnoCSS preset that adds the classes of the used components (required)
import { presetVunorVue, getComponentClasses } from '@vunor/vue/preset'

// Toasts, PI composables (provide/inject)
import { useAppToasts, useInputPi, useInputProps, useInputBaseProps,
         useCardPI } from '@vunor/vue'
import { useProvideInject, mergeCssClasses } from '@vunor/vue/utils'

// Vue / Nuxt integration
import { VunorVueResolver } from '@vunor/vue/vite'   // unplugin-vue-components resolver
// nuxt.config: modules: ['@vunor/vue/nuxt', '@unocss/nuxt']

// Components: import VuButton from '@vunor/vue/Button', or auto-imported by the resolver / module
// <VuButton>, <VuCard>, <VuCardHeader>, <VuCardInner>, <VuDialog>, <VuTabs>,
// <VuMenu>, <VuMenuItem>, <VuPopover>, <VuAppLayout>, <VuAppToasts>,
// <VuIcon>, <VuLoadingIndicator>, <VuInnerLoading>, <VuLabel>, <VuPagination>,
// <VuProgressBar>, <VuOverflowContainer>, <VuCalendar>,
// <VuInput>, <VuInputBase>, <VuSelect>, <VuCombobox>, <VuCheckbox>,
// <VuRadioGroup>, <VuSlider>, <VuDatePicker>, <VuDelayedSwitch>, <VuDevTools>
```

### Cheatsheet of semantic classes

```html
<!-- palette scope -->
<div class="scope-primary | scope-error | scope-good | scope-warn |
            scope-secondary | scope-grey | scope-neutral">…</div>

<!-- depth backgrounds (auto light/dark) -->
<div class="layer-0">…</div>   <!-- 0 outermost, 4 innermost -->

<!-- colored blocks (semantic background+text+border bundle) -->
<div class="surface-0">…</div>             <!-- = layer-0 -->
<div class="surface-50 | surface-100 | … | surface-900">…</div>

<!-- direct CSS-var painting -->
<div class="current-bg-scope-color-500 current-text-white">
  <span class="bg-current text-current">…</span>
</div>
<div class="bg-scope-color-500/50 text-scope-light-1">…</div>

<!-- tone slots (set automatically by layer-X / surface-X) -->
<span class="text-current">primary</span>
<span class="text-current-muted">secondary / placeholder weight</span>
<span class="text-current-hl">accent text (scope-color-700, 300 in dark: WCAG AA)</span>
<button class="border-current hover:border-current-hover hover:bg-current-hover">hover-step</button>

<!-- clickable styles -->
<button class="c8-filled | c8-flat | c8-outlined | c8-light | c8-chrome">…</button>
<!-- c8-chrome stays neutral inside any scope (use for Cancel / Select all / None
     buttons sitting next to a scoped primary CTA) -->
<!-- c8-flat-selected fires on data-selected | aria-selected | aria-pressed | data-on,
     or stacked as a class: class="c8-flat c8-flat-selected" -->

<!-- input styles -->
<div class="i8 i8-filled | i8-flat | i8-round">…</div>

<!-- public composition primitives (compose on hand-rolled elements) -->
<button class="scope-primary c8-filled btn">Save</button>           <!-- layout glue for clickables -->
<button class="c8-flat btn btn-square"><span class="i--x btn-icon"/></button>
<input  class="i8-bare h-fingertip-m px-$m" />                       <!-- standalone input, no .i8 wrapper -->
<div    class="popup-card w-[14em]">                                 <!-- popover surface chrome -->
  <button class="menu-item">Row</button>
</div>
<button class="c8-flat btn" aria-disabled="true">…</button>         <!-- no hover/press wash; btn fades it (opacity-80, disabled-soft overrides) -->
<a class="disabled-soft" aria-disabled="true">…</a>                  <!-- canonical visual disabled (opacity-40) -->
<li class="c8-flat press">…</li>                                     <!-- press feedback: shrinks while pressed -->
<!-- all vunor hover paint is gated on @media (hover: hover) (primary input); use whenHover / whenHoverIdle keys in your own shortcuts -->


<!-- card -->
<VuCard level="h3" rounded dense>…</VuCard>

<!-- spacing & typography -->
<p class="text-h1 text-mb-$m">Title</p>          <!-- font-aware margin -->
<div class="p-$m gap-$s h-fingertip rounded-base">…</div>
```

## Ground rules

- **Manage color through `scope-*`, not hard-coded palette names.** The page chrome stays neutral by default (`scope-neutral` is preflight-installed on `:root`). Apply `scope-primary` (or `scope-secondary`) only on accent elements — primary buttons, focused inputs, brand banners. To reflect state, switch to `scope-error` for negatives/destructive actions, `scope-warn` for warnings, `scope-good` for success.
- **Inside components, prefer scope-relative classes over fixed colors.** Reach for `bg-current`, `text-current`, `border-current`, `text-current-hl`, `bg-current/10`, or `bg-scope-color-500` — *not* `bg-primary-500`. That way the same component re-tints automatically when its parent scope changes (`<button class="c8-filled">` works in any scope; `<button class="bg-primary-500">` does not). Use specific palette colors (`bg-primary-500`, `text-error-700`) only when you genuinely need a scope-independent color.
- **Don't write `<style>` blocks or scoped styles.** Compose UnoCSS utilities and Vunor shortcuts. To customize component appearance, override its shortcut via `vunorShortcuts(myOverrides)` — see [references/shortcuts.md](references/shortcuts.md).
- **Layers and surfaces handle dark mode for you** — they read `--scope-light-*` in light mode and `--scope-dark-*` under `.dark`/`prefers-color-scheme: dark`. Don't add `dark:` prefixes to layer/surface utilities.
- **Spacing tokens use a `$` prefix**: `p-$m`, `gap-$s`, `m-$l`. Plain `p-m` is a different (built-in UnoCSS) utility.
- **Touch targets default to `--v-fingertip` (3em).** Buttons/inputs use `h-fingertip`; override per-subtree with `fingertip-xs|s|m|l|xl`. The sized utilities (`h-fingertip-s`, `size-fingertip-xs`, …) read `--v-fingertip-xs` … `--v-fingertip-xl`, so one `@media (pointer: coarse) { html:root { … } }` rule raises every touch target — recipe in [references/theme.md](references/theme.md#fingertip).
- **`scope-{name}` only sets variables.** It paints nothing on its own — combine with `bg-current`, `layer-*`, `surface-*`, `c8-*`, `i8-*`, etc.
