# @vunor/vue

30+ Vue 3 components styled with the [`vunor`](https://github.com/mav-rik/vunor/tree/main/packages/vunor#readme) UnoCSS theme and built on [Reka UI](https://reka-ui.com), which provides keyboard navigation and ARIA. Works with Vite and Nuxt.

## Install

```bash
pnpm add @vunor/vue vunor vue unocss reka-ui
```

`vunor`, `vue`, `unocss` and `reka-ui` are peer dependencies: your app provides them, so it has a single copy of each (two copies of Vue or Reka UI break reactivity and SSR). Keep `@vunor/vue` and `vunor` on the same version.

`vue-router` is optional: `<VuButton :to>` uses the `RouterLink` your app registers.

## Set up with Vite

```bash
pnpm add @unocss/reset
pnpm add -D unplugin-vue-components
```

**uno.config.ts**

```ts
import { presetVunorVue } from '@vunor/vue/preset'
import { defineConfig } from 'unocss'
import { presetVunor, vunorShortcuts } from 'vunor/theme'

export default defineConfig({
  presets: [presetVunor(), presetVunorVue()],
  shortcuts: [vunorShortcuts()],
})
```

> **`presetVunorVue()` is required.** UnoCSS does not scan the compiled components in `node_modules`, so this preset adds the classes of the components you use. Without it nothing fails, but the components lose part of their CSS.

**vite.config.ts**

```ts
import vue from '@vitejs/plugin-vue'
import { VunorVueResolver } from '@vunor/vue/vite'
import UnoCSS from 'unocss/vite'
import Components from 'unplugin-vue-components/vite'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [vue(), UnoCSS(), Components({ resolvers: [VunorVueResolver] })],
})
```

`VunorVueResolver` imports `<VuButton>` and the other components when a template uses them. Without it, import them yourself:

```ts
import VuButton from '@vunor/vue/Button'
```

**main.ts**

```ts
import { createApp } from 'vue'

import App from './App.vue'

import '@unocss/reset/tailwind.css'
import 'virtual:uno.css'

createApp(App).mount('#app')
```

**App.vue**

```vue
<script setup lang="ts">
import { ref } from 'vue'

const name = ref('')
</script>

<template>
  <VuCard level="h3" rounded class="layer-1">
    <VuCardHeader>Profile</VuCardHeader>
    <VuInput v-model="name" label="Your name" design="filled" />
    <VuButton class="scope-primary c8-filled" label="Save" />
  </VuCard>
</template>
```

## Set up with Nuxt

```bash
pnpm add -D @unocss/nuxt
```

```ts
// nuxt.config.ts
export default defineNuxtConfig({
  modules: ['@vunor/vue/nuxt', '@unocss/nuxt'],
})
```

The module registers all `Vu*` components. The UnoCSS configuration goes in `uno.config.ts`, the same as [with Vite](#set-up-with-vite), `presetVunorVue()` included.

To register only some components, or none, use the `vunor` key:

```ts
export default defineNuxtConfig({
  modules: ['@vunor/vue/nuxt', '@unocss/nuxt'],
  vunor: { components: ['Button', 'Input', 'Card'] }, // or false
})
```

## Which components get their CSS

`presetVunorVue()` looks at the files UnoCSS scans (`.vue`, `.jsx`, `.tsx`, `.html` and others by default, not plain `.ts` and `.js`) and finds a component by:

- its tag, written `<VuButton`. The kebab-case form `<vu-button>` is not found;
- its import path, `'@vunor/vue/Button'`, whatever name you import it under.

For a component used in another way, for example one you register globally in `main.ts` and use under your own name, add its classes to the safelist:

```ts
import { getComponentClasses, presetVunorVue } from '@vunor/vue/preset'
import { defineConfig } from 'unocss'
import { presetVunor, vunorShortcuts } from 'vunor/theme'

export default defineConfig({
  presets: [presetVunor(), presetVunorVue()],
  shortcuts: [vunorShortcuts()],
  safelist: getComponentClasses('Button', 'Card'),
})
```

## Icons

Pass any UnoCSS icon class to the components: `<VuButton icon="i-mdi-check" />`. This needs UnoCSS's `presetIcons` and an icon set such as `@iconify-json/mdi`.

Some components also show an icon of their own, under a class that starts with `i--`. The package does not include these icons. Map them to icons of your set in `uno.config.ts`:

```ts
import { presetVunorVue } from '@vunor/vue/preset'
import { defineConfig, presetIcons } from 'unocss'
import { presetVunor, vunorShortcuts } from 'vunor/theme'

const icons = {
  'i--calendar': 'i-mdi-calendar', // DatePicker
  'i--checkmark': 'i-mdi-check', // Checkbox
  'i--dash': 'i-mdi-minus', // Checkbox, indeterminate
  'i--chevron-down': 'i-mdi-chevron-down', // Select, Combobox
  'i--chevron-up': 'i-mdi-chevron-up', // Select
  'i--chevron-left': 'i-mdi-chevron-left', // Calendar, DatePicker, Pagination
  'i--chevron-right': 'i-mdi-chevron-right', // Calendar, DatePicker, Pagination
  'i--chevron-left-2': 'i-mdi-chevron-double-left', // Pagination
  'i--chevron-right-2': 'i-mdi-chevron-double-right', // Pagination
  'i--clear': 'i-mdi-close', // Combobox
  'i--close': 'i-mdi-close', // Dialog
  'i--more-vert': 'i-mdi-dots-vertical', // Popover, default trigger
  'i--search': 'i-mdi-magnify', // Menu, Combobox
}

export default defineConfig({
  presets: [presetVunor(), presetVunorVue(), presetIcons()],
  shortcuts: [vunorShortcuts(), icons],
  safelist: Object.keys(icons),
})
```

## Styling

The components have no styles of their own. They use the classes of the theme, so you can:

- set the color and the variant with classes: `<VuButton class="scope-error c8-flat" />`;
- change a style everywhere by adding to its shortcut: `vunorShortcuts(defineShortcuts({ 'c8-filled': { '': 'rounded-full' } }))`;
- change the palette, type scale, radius and touch targets in `presetVunor({ … })`.

All of this is in the [`vunor` documentation](https://github.com/mav-rik/vunor/tree/main/packages/vunor#readme).

## Components

Use the `Vu` prefix in templates (`<VuButton>`) and the name without it in import paths (`@vunor/vue/Button`).

### Layout

| Component      | Description                                                              |
| -------------- | ------------------------------------------------------------------------ |
| `VuAppLayout`  | App shell with a header, left and right side panels and the main content |
| `VuCard`       | Container whose padding follows its heading size                         |
| `VuCardHeader` | Card heading                                                             |
| `VuCardInner`  | Card section with the same padding as the card                           |
| `VuTabs`       | Tabs with content panels                                                 |
| `VuDialog`     | Modal dialog with an overlay, a title and footer buttons                 |
| `VuPopover`    | Floating panel anchored to a trigger                                     |

### Form inputs

| Component      | Description                                                |
| -------------- | ---------------------------------------------------------- |
| `VuInput`      | Text field or textarea with floating label, hint and error |
| `VuSelect`     | Dropdown select, single or multiple                        |
| `VuCombobox`   | Dropdown with search, single or multiple                   |
| `VuCheckbox`   | Checkbox with an indeterminate state                       |
| `VuRadioGroup` | Group of radio buttons                                     |
| `VuSlider`     | Slider with one or more thumbs                             |
| `VuDatePicker` | Date field with a calendar popup                           |
| `VuLabel`      | Label text                                                 |

### Actions

| Component      | Description                                           |
| -------------- | ----------------------------------------------------- |
| `VuButton`     | Button or link with icon, loading and selected states |
| `VuMenu`       | Searchable, grouped menu                              |
| `VuMenuItem`   | One row of a menu                                     |
| `VuPagination` | Page navigation                                       |

### Feedback

| Component            | Description                                             |
| -------------------- | ------------------------------------------------------- |
| `VuAppToasts`        | Shows the toasts created with `useAppToasts()`          |
| `VuProgressBar`      | Progress bar                                            |
| `VuLoadingIndicator` | Spinner                                                 |
| `VuInnerLoading`     | Spinner over the nearest positioned (`relative`) parent |

### Utility

| Component             | Description                                                                       |
| --------------------- | --------------------------------------------------------------------------------- |
| `VuIcon`              | Shows a UnoCSS icon                                                               |
| `VuCalendar`          | Calendar grid without an input field                                              |
| `VuOverflowContainer` | Row that shows as many `items` as fit and an `overflow` slot for the rest         |
| `VuDelayedSwitch`     | Passes a boolean on after a delay, for example to let a closing animation finish  |
| `VuDevTools`          | Floating panel to try palette settings on the running page (Vite dev server only) |

### Building blocks

Parts of the components above, for building your own variants: `VuButtonBase`, `VuInputBase`, `VuSelectBase`, `VuDatePickerBase`, `VuDatePickerInner`, `VuDatePickerPopup`.

## Toasts

Mount `<VuAppToasts />` once, near the root of the app. Create toasts from anywhere:

```ts
import { useAppToasts } from '@vunor/vue'

const { create } = useAppToasts()

const close = create({ title: 'Saved', message: 'Your changes are saved.', duration: 5000 })
```

`create` returns a function that closes the toast. `actions: [{ text, action }]` replaces the default "Dismiss" button.

## Package exports

| Import              | What you get                                                                                                                                        |
| ------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| `@vunor/vue`        | `useAppToasts`, `useCardPI`, and the input composables `useInputPi`, `useInputProps`, `useInputBaseProps`, `useInputDataAttrs`, `useHtmlInputAttrs` |
| `@vunor/vue/{Name}` | One component as the default export, for example `@vunor/vue/Button`                                                                                |
| `@vunor/vue/preset` | `presetVunorVue`, `getComponentClasses`, `componentClasses`                                                                                         |
| `@vunor/vue/vite`   | `VunorVueResolver` for `unplugin-vue-components`                                                                                                    |
| `@vunor/vue/nuxt`   | The Nuxt module                                                                                                                                     |
| `@vunor/vue/utils`  | `mergeCssClasses`, `useProvideInject`                                                                                                               |

## AI Agent Skill

```bash
npx skills add mav-rik/vunor
```

The skill teaches AI coding agents the theme and the component API. Learn more at [skills.sh](https://skills.sh).

## License

MIT
