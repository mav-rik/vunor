---
description: Use the Vunor theme in React, Svelte or plain HTML with the UnoCSS integration of your build tool.
---

# Without Vue

The package `vunor` contains no Vue. It gives UnoCSS colours, sizes and named styles, and you write classes in whatever your framework calls a template.

```bash
npm install vunor unocss @unocss/reset
```

`uno.config.ts` is the same everywhere:

```ts
import { defineConfig } from 'unocss'
import { presetVunor, vunorShortcuts } from 'vunor/theme'

export default defineConfig({
  presets: [presetVunor()],
  shortcuts: [vunorShortcuts()],
})
```

## React with Vite

```ts
// vite.config.ts
import react from '@vitejs/plugin-react'
import UnoCSS from 'unocss/vite'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [UnoCSS(), react()],
})
```

```tsx
// src/main.tsx
import '@unocss/reset/tailwind.css'
import 'virtual:uno.css'
```

```tsx
export function SaveButton({ busy }: { busy: boolean }) {
  return (
    <button className="scope-primary c8-filled btn" disabled={busy}>
      Save
    </button>
  )
}
```

## Other tools

UnoCSS has integrations for Svelte, Astro, Webpack, PostCSS, a command line and more: see [its list](https://unocss.dev/integrations/). Set up the one you need, with the config above.

## Dialogs, menus and selects

The theme has the styles, your framework brings the behaviour. Take a library without styles of its own and put Vunor's classes on its parts:

| Part                    | Classes                         |
| ----------------------- | ------------------------------- |
| Popup, menu             | `popup-card`                    |
| Entry of a menu         | `btn menu-item`                 |
| Dialog and its backdrop | `dialog-card`, `dialog-overlay` |
| Text field              | `i8-bare h-fingertip px-$m`     |

`c8-*` and `menu-item` also react to `data-highlighted` and `aria-selected`, which such libraries set.

## Class names in variables

UnoCSS reads your files as text. A name put together at run time, such as `` `scope-${color}` ``, is not found. Write the full names somewhere in the file, or list them in `safelist`:

```ts
defineConfig({
  safelist: ['scope-good', 'scope-warn', 'scope-error'],
})
```

UnoCSS looks at `.html`, `.jsx`, `.tsx`, `.vue`, `.svelte` and similar files, but not at plain `.js` and `.ts`.

## Next steps

- [Buttons](/guide/buttons)
- [Forms](/guide/forms)
- [Dark Mode](/guide/dark-mode)
