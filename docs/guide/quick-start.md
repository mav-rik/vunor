---
description: From an empty folder to a styled page with the Vunor theme and UnoCSS, without a framework, in a few minutes.
---

# Quick Start

This page starts with the theme alone and plain HTML. If you use Vue, take [Quick Start with Vue](/guide/quick-start-vue) instead.

## 1. Create a project

```bash
npm create vite@latest my-app -- --template vanilla-ts
cd my-app
npm install vunor unocss @unocss/reset
```

## 2. Turn the theme on

Create `uno.config.ts`:

```ts
import { defineConfig } from 'unocss'
import { presetVunor, vunorShortcuts } from 'vunor/theme'

export default defineConfig({
  presets: [presetVunor()],
  shortcuts: [vunorShortcuts()],
})
```

`presetVunor()` brings colours, sizes and rules. `vunorShortcuts()` brings the ready styles, such as `btn` and `c8-filled`.

Create `vite.config.ts`:

```ts
import UnoCSS from 'unocss/vite'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [UnoCSS()],
})
```

Replace everything in `src/main.ts` with:

```ts
import '@unocss/reset/tailwind.css'
import 'virtual:uno.css'
```

The reset removes the styles of the browser. `virtual:uno.css` is the CSS that UnoCSS writes for your page.

## 3. Write a page

Replace the `<body>` in `index.html`:

```html
<body class="layer-0 p-$l">
  <main class="scope-primary card-h4 layer-0 border rounded-$card-spacing max-w-24em">
    <h1 class="text-card-header text-mt-0 text-mb-$m">Sign in</h1>
    <form class="flex flex-col gap-$m">
      <input class="i8-bare h-fingertip px-$m" type="email" placeholder="Email" />
      <button class="c8-filled btn">Continue</button>
    </form>
  </main>
  <script type="module" src="/src/main.ts"></script>
</body>
```

```bash
npm run dev
```

The page shows a card with a field and a blue button.

## 4. Make it yours

Give `presetVunor()` some options:

```ts
presets: [
  presetVunor({
    palette: { colors: { primary: '#c2185b' } },
    baseRadius: '1em',
  }),
],
```

Button, field and focus ring are now pink and rounder. On the [home page](/#try) you can try such settings and copy the result.

Add `class="dark"` to `<html>`, and the page is dark.

## Next steps

- [The Main Idea](/guide/the-main-idea) explains why the classes say what they mean.
- [Core Concepts](/guide/core-concepts) explains `scope`, `layer` and the other words.
- [Without Vue](/guide/without-vue) shows React and other build tools.
- [Theme](/guide/theme-settings) shows what you can change.
