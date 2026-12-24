---
description: From an empty folder to a Vue app with Vunor components, icons and your own theme, in a few minutes.
---

# Quick Start with Vue

This page sets up a Vue app with the theme and the components. For Nuxt, see [Nuxt](/guide/nuxt).

## 1. Create a project

```bash
npm create vite@latest my-app -- --template vue-ts
cd my-app
npm install @vunor/vue vunor unocss reka-ui @unocss/reset @iconify-json/mdi
npm install -D unplugin-vue-components
```

## 2. Turn the theme on

Create `uno.config.ts`:

```ts
import { presetVunorVue } from '@vunor/vue/preset'
import { defineConfig, presetIcons } from 'unocss'
import { presetVunor, vunorShortcuts } from 'vunor/theme'

// The icons some components show, taken from Material Design Icons
const icons = {
  'i--calendar': 'i-mdi-calendar',
  'i--checkmark': 'i-mdi-check',
  'i--dash': 'i-mdi-minus',
  'i--chevron-down': 'i-mdi-chevron-down',
  'i--chevron-up': 'i-mdi-chevron-up',
  'i--chevron-left': 'i-mdi-chevron-left',
  'i--chevron-right': 'i-mdi-chevron-right',
  'i--chevron-left-2': 'i-mdi-chevron-double-left',
  'i--chevron-right-2': 'i-mdi-chevron-double-right',
  'i--clear': 'i-mdi-close',
  'i--close': 'i-mdi-close',
  'i--more-vert': 'i-mdi-dots-vertical',
  'i--search': 'i-mdi-magnify',
}

export default defineConfig({
  presets: [presetVunor(), presetVunorVue(), presetIcons()],
  shortcuts: [vunorShortcuts(), icons],
  safelist: Object.keys(icons),
})
```

::: warning Don't leave out `presetVunorVue()`
UnoCSS does not look into the compiled components. This preset adds the classes of those you use. Without it there is no error, but the components lose part of their styles.
:::

Replace `vite.config.ts`:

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

The resolver imports `<VuButton>` and the others where a template uses them.

Replace `src/main.ts`:

```ts
import '@unocss/reset/tailwind.css'
import 'virtual:uno.css'
import { createApp } from 'vue'

import App from './App.vue'

createApp(App).mount('#app')
```

## 3. Write a page

Replace `src/App.vue`:

```vue
<script setup lang="ts">
import { ref } from 'vue'

const name = ref('')
const plan = ref('Free')
</script>

<template>
  <main class="layer-0 p-$l">
    <VuCard level="h4" rounded class="scope-primary border max-w-24em flex flex-col gap-$m">
      <VuCardHeader>Create an account</VuCardHeader>
      <VuInput v-model="name" label="Your name" design="filled" />
      <VuSelect v-model="plan" label="Plan" design="filled" :items="['Free', 'Team']" />
      <VuButton class="c8-filled" label="Continue" />
    </VuCard>
  </main>
</template>
```

```bash
npm run dev
```

The page shows a card with a text field, a select and a blue button.

## Next steps

- [Core Concepts](/guide/core-concepts) explains `scope`, `layer` and the other words.
- [Components](/components/) shows each component live, with its props.
- [Forms](/guide/forms) builds a form with errors.
- [Theme Settings](/guide/theme-settings) changes colours, spacing and rounding.
