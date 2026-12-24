---
description: Change a ready style of Vunor in part, combine the shortcuts of a library with yours, and see who wins, state by state.
---

# Change and Merge Shortcuts

You can change a ready style without copying it: write a shortcut with the same name, and only what you add or remove. Vunor merges the two. The same works for the styles of a component library that uses Vunor.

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

All filled buttons are now pills with capitals. Colours, hover, focus and dark mode stay as they were. If the notation is new to you, read [Shortcuts](/guide/shortcuts) first.

## How two shortcuts become one {#how-it-merges}

`vunorShortcuts(mine)` merges your styles into Vunor's by itself. For the styles of a library, call `mergeVunorShortcuts([library, app])` first. Both work alike: the later map comes last, and its classes are added **per state**, such as hover or dark mode. Here is a library with a chip, and an app that changes it:

@example-code merge/Append merge/append.ts

This is the result, one line per state:

@merged append chip

- **Always:** both roundings are there. The app's stands last, so the chip is round.
- **Hover:** also both, and the app's shade 400 wins.
- **Dark mode:** the app says nothing about it, so the library's shade 700 stays. The app's classes under `''` apply there too, as long as the library has nothing of the same kind under `'dark:'`.

## More than two sources {#several-sources}

An app often has three: Vunor's own styles, those of a component library, and its own. Put the maps in order, from the most general to the most special. `vunorShortcuts()` always puts Vunor's first:

@example-code merge/Three merge/three.ts

For the button, `c8-filled`, that gives:

@merged three c8-filled

The app's `rounded-r2` wins over the library's `rounded-full`, and that over Vunor's `rounded-r1`. The library's shadow stays, as nobody objects. The dark rim is gone, because the app removed it with `''`. All other states are Vunor's.

## Remove or replace

@example-code merge/Remove merge/remove.ts

The first box is in light mode, the second in dark mode.

@merged remove chip

| You write                       | What happens to the earlier classes                                       |
| ------------------------------- | ------------------------------------------------------------------------- |
| `'dark:': 'shadow-none'`        | They stay, yours are added                                                |
| `'dark:': ''`                   | Those under `'dark:'` are removed, also nested ones such as `dark:hover:` |
| `'dark:': replaceShortcut('…')` | Removed in the same way, then yours are added                             |
| `chip: ''`                      | The whole style is removed                                                |
| `chip: replaceShortcut({ … })`  | The whole style is replaced by yours                                      |

::: warning `'': ''` removes everything
The key `''` stands for the whole shortcut here, not only for its base. `chip: { '': '' }` empties the style, and `chip: { '': replaceShortcut('…') }` drops all its states too. To take one class out of the base, add one that wins over it.
:::

A removal is kept when you merge again: if a library removes Vunor's dark rim, it is also gone in your app.

## Who wins

Under one key, the class that stands last wins **if both come from the same utility**: `rounded-full` over `rounded-r2`, `px-$s` over `px-$l`. Between two different utilities the place in the text does not count. UnoCSS writes the CSS in the order of its own rules, whatever the order of your classes:

@example-code merge/Order merge/order.ts

@merged order chip

`rounded-full` wins, as it is the same utility. `p-$s` has no effect at all: `px-$l` and `py-$xs` set the same sides, and UnoCSS writes them after `p-…`. Backgrounds have the same trap: inside a shortcut, `bg-black` loses to the `bg-current` of `c8-filled`.

If your class has no effect:

1. Use the same utility as the class you want to beat: `px-$s py-$s`, or `current-bg-black`.
2. Or mark it as important: `!p-$s`.

## Change hover and press

Each state wins over the base, so a new base colour does not reach them. With shade 800 under `''`, a hovered button would go _back_ to 700. Vunor's looks have names for these two states, so change all three:

```ts
defineShortcuts({
  'c8-filled': { '': 'current-bg-scope-color-700' },
  'c8-filled-hover': 'current-bg-scope-color-800',
  'c8-filled-active': 'current-bg-scope-color-900',
})
```

`c8-filled-hover` is also the look for keyboard focus. To change hover alone, use exactly the keys that Vunor uses:

```ts
import { defineShortcuts, whenEnabled, whenHoverIdle } from 'vunor/theme'

defineShortcuts({
  'c8-filled': {
    [whenEnabled]: { [whenHoverIdle]: 'current-bg-scope-color-900' },
  },
})
```

A plain `'hover:'` or `[whenHover]` key loses here: it makes a second, weaker CSS rule.

## Two maps in the config are not merged {#two-maps}

UnoCSS takes the later map for a name and forgets the earlier one:

```ts
shortcuts: [
  vunorShortcuts(),
  { 'c8-filled': 'rounded-full' }, // nothing else is left of c8-filled
]
```

So merge first, and pass one map: `vunorShortcuts(mergeVunorShortcuts([library, app]))`.

## Next steps

- [Names of all ready styles](/reference/shortcuts), and all functions
- [Theme](/guide/theme-settings), for changes to all colours or sizes
