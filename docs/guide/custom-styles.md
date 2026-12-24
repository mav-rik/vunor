---
description: Add classes to a ready style, change one state such as hover, replace a style, and define styles of your own with the same tools.
---

# Custom Styles

Every ready style has a name, such as `btn` or `c8-filled`. Hand your own classes for that name to `vunorShortcuts()`, and they are added everywhere:

```ts
import { defineConfig } from 'unocss'
import { defineShortcuts, presetVunor, vunorShortcuts } from 'vunor/theme'

const mine = defineShortcuts({
  'c8-filled': { '': 'rounded-full uppercase' },
})

export default defineConfig({
  presets: [presetVunor()],
  shortcuts: [vunorShortcuts(mine)],
})
```

All filled buttons are now pills with capitals. Colours, hover, focus and dark mode stay.

## States

The keys are the variants of UnoCSS, and `''` means "always":

```ts
defineShortcuts({
  'c8-filled': {
    '': 'shadow-md',
    'dark:': 'shadow-none',
    'md:': 'px-$l',
  },
})
```

Keys can be nested: `{ 'dark:': { 'focus:': '…' } }`.

## Hover

Vunor's looks use hover only where the device has a real pointer, and never on disabled elements. To change a hover colour, use the same two keys:

```ts
import { defineShortcuts, whenEnabled, whenHoverIdle } from 'vunor/theme'

defineShortcuts({
  'c8-filled': {
    [whenEnabled]: { [whenHoverIdle]: 'current-bg-scope-color-900' },
  },
})
```

A plain `'hover:'` key does not win here.

## Remove or replace

| You write                       | What happens                               |
| ------------------------------- | ------------------------------------------ |
| `'dark:': 'shadow-none'`        | Added to Vunor's classes                   |
| `'dark:': ''`                   | Vunor's classes for this state are removed |
| `'dark:': replaceShortcut('…')` | Removed, and yours are used instead        |
| `press: replaceShortcut({ … })` | The whole style is replaced                |

```ts
import { defineShortcuts, replaceShortcut } from 'vunor/theme'

defineShortcuts({
  press: replaceShortcut({ 'active:': 'scale-95' }),
})
```

## Styles of your own {#your-own}

The same tool makes new styles. They may use Vunor's:

```ts
import { defineShortcuts, whenHover } from 'vunor/theme'

const mine = defineShortcuts({
  'list-row': {
    '': 'flex items-center gap-$s px-$m min-h-fingertip rounded-base',
    [whenHover]: 'bg-current-hover',
  },
  'btn-danger': 'scope-error c8-filled btn',
})
```

`whenHover` is hover for devices that have it.

## One element only

You don't need a shortcut for that. Write the class on the element:

```html
<button class="scope-primary c8-filled btn rounded-full">Save</button>
```

## Pitfalls

- An added class wins over an earlier one of the same kind: `rounded-full` over `rounded-base`. Between different kinds, UnoCSS decides by its own order: `px-4` wins over `p-2` in any case. If your class has no effect, use the same kind, or mark it with `!`.
- If your style has the name of one of Vunor's, both are merged. Choose another name, or use `replaceShortcut`.

## Next steps

- [Names of all ready styles](/reference/shortcuts)
- [Theme Settings](/guide/theme-settings), for changes to all sizes or colours
