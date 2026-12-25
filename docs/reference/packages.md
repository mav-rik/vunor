---
description: What vunor and @vunor/vue export, their import paths, and the versions of UnoCSS, Vue and Reka UI they need.
---

# Packages

Keep `vunor` and `@vunor/vue` on the same version. Both are ES modules; in CommonJS, `require()` loads all of them except the components, on Node 20.19, 22.12 or later.

## vunor

Needs `unocss` 66.2.1 or a later 66.

| Import          | What you get                                                                                                 |
| --------------- | ------------------------------------------------------------------------------------------------------------ |
| `vunor/theme`   | `presetVunor`, `vunorShortcuts` and the [other functions for styles](/reference/shortcuts#functions)         |
| `vunor/palette` | `generatePalette`, `colorToRgbWithOpacity`, `MIN_LIGHT_END`: the colours without UnoCSS, also in the browser |

There is no import from `vunor` itself.

```ts
import { generatePalette } from 'vunor/palette'

// Takes the `palette` options of presetVunor()
const { colors } = generatePalette({ colors: { primary: '#6b4eff' } })
colors['primary-500'] // '#876dfd'
```

## @vunor/vue

Needs `vunor`, `unocss`, `vue` 3.5 and `reka-ui` 2.8, or later ones of the same major version. Your app installs them, so that there is one copy of each.

| Import                        | What you get                                                                                                                                                              |
| ----------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `@vunor/vue/Button` and so on | One [component](/components/)                                                                                                                                             |
| `@vunor/vue`                  | `useAppToasts`, and functions for fields and cards of your own: `useInputPi`, `useInputProps`, `useInputBaseProps`, `useInputDataAttrs`, `useHtmlInputAttrs`, `useCardPI` |
| `@vunor/vue/preset`           | `presetVunorVue`, `getComponentClasses`, `componentClasses`                                                                                                               |
| `@vunor/vue/vite`             | `VunorVueResolver`                                                                                                                                                        |
| `@vunor/vue/nuxt`             | The [Nuxt](/guide/nuxt) module                                                                                                                                            |
| `@vunor/vue/utils`            | `mergeCssClasses`, `useProvideInject`                                                                                                                                     |

### `presetVunorVue()`

Adds the classes of the components you use to the CSS. It finds a component by its tag, `<VuButton`, or by its import path, `'@vunor/vue/Button'`, in the files that UnoCSS reads.

If you use a component in another way, for example registered under your own name in `main.ts`, add its classes yourself:

```ts
import { getComponentClasses, presetVunorVue } from '@vunor/vue/preset'

export default defineConfig({
  presets: [presetVunor(), presetVunorVue()],
  shortcuts: [vunorShortcuts()],
  safelist: getComponentClasses('Button', 'Card'),
})
```

### `VunorVueResolver`

For `unplugin-vue-components`. Imports `<VuButton>` from `@vunor/vue/Button`, and so on for every tag that starts with `Vu`.
