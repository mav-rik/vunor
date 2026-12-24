---
description: Set up Vunor and its Vue components in a Nuxt app with two modules and one UnoCSS config.
---

# Nuxt

```bash
npm install @vunor/vue vunor unocss reka-ui @unocss/reset @iconify-json/mdi
npm install -D @unocss/nuxt
```

`nuxt.config.ts`:

```ts
export default defineNuxtConfig({
  modules: ['@vunor/vue/nuxt', '@unocss/nuxt'],
  css: ['@unocss/reset/tailwind.css'],
})
```

The module of Vunor registers all `Vu*` components. The one of UnoCSS writes the CSS.

`uno.config.ts` is the same as [with Vite](/guide/quick-start-vue#_2-turn-the-theme-on), with `presetVunorVue()` and the icons.

Now use the components without an import:

```vue
<template>
  <VuCard level="h4" rounded class="layer-0 border">
    <VuCardHeader>Hello</VuCardHeader>
    <VuButton class="scope-primary c8-filled" label="Start" to="/start" />
  </VuCard>
</template>
```

## Register fewer components

```ts
export default defineNuxtConfig({
  modules: ['@vunor/vue/nuxt', '@unocss/nuxt'],
  vunor: { components: ['Button', 'Input', 'Card'] },
})
```

`components: false` registers none; import them yourself from `@vunor/vue/Button` and so on.

## Pitfalls

- With pnpm, keep one version of `vue` in the whole workspace. Two copies break rendering on the server, with errors that don't mention Vue.

## Next steps

- [Components](/components/)
- [Dark Mode](/guide/dark-mode)
