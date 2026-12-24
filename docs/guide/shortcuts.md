---
description: Give a look a name. How the ready styles of Vunor are built, state by state, and how to write your own with hover, dark mode and disabled.
---

# Shortcuts

A shortcut is one class name that stands for several classes. You write a look once, with all its states, and use its name everywhere. Vunor's ready styles, such as `btn` and `c8-filled`, are shortcuts too.

```ts
import { defineConfig } from 'unocss'
import { defineShortcuts, presetVunor, vunorShortcuts } from 'vunor/theme'

const mine = defineShortcuts({
  'btn-danger': 'scope-error c8-filled btn',
})

export default defineConfig({
  presets: [presetVunor()],
  shortcuts: [vunorShortcuts(mine)],
})
```

`<button class="btn-danger">` is now a red button. `vunorShortcuts(mine)` gives UnoCSS all of Vunor's shortcuts together with yours.

## Read one of Vunor's

A shortcut with states is an object. Each key says _when_, and its value says _which classes_. This is `c8-filled`, the look of a main button:

```ts
defineShortcuts({
  'c8-filled': {
    '': [
      'current-bg-scope-color-600 rounded-r1 bg-current',
      'current-text-white text-current current-icon-white icon-current/100',
    ],
    'dark:': 'ring-1 ring-inset [--un-ring-color:rgb(var(--scope-color-500))]',
    'focus-visible:': 'c8-filled-hover',
    [whenEnabled]: {
      [whenHoverIdle]: 'c8-filled-hover',
      'data-[highlighted]:': 'c8-filled-hover',
      'active:': 'c8-filled-active',
      'data-[active]:': 'c8-filled-active',
    },
  },
  'c8-filled-hover': 'current-bg-scope-color-700',
  'c8-filled-active': 'current-bg-scope-color-800',
})
```

| Key                             | When                                             | What it does                                                                |
| ------------------------------- | ------------------------------------------------ | --------------------------------------------------------------------------- |
| `''`                            | Always                                           | Picks shade 600 (`current-bg-…`), paints it (`bg-current`), sets white text |
| `'dark:'`                       | In dark mode                                     | Adds a thin rim, so that the button stands out from a dark ground           |
| `'focus-visible:'`              | With the keyboard focus                          | Looks like hover                                                            |
| `whenEnabled`                   | Not disabled                                     | Holds the four keys below, so a disabled button does not react              |
| `whenHoverIdle`                 | The pointer is over it, but it is not pressed    | One shade darker                                                            |
| `'data-[highlighted]:'`         | Chosen with the arrow keys, in a menu of Reka UI | Looks like hover                                                            |
| `'active:'`, `'data-[active]:'` | Pressed, or marked as active                     | Two shades darker                                                           |

@example shortcuts/States

Note how the colour works. `bg-current` paints the _current_ background. A state only picks another one with `current-bg-…`, and the paint follows. No colour has a name here, only a shade of the scope, and that is why the same shortcut works in every scope.

## Write your own {#write-your-own}

Hand an object like that to `defineShortcuts()`. It changes nothing, but your editor then knows the types.

- A key is a variant of UnoCSS **with its colon**: `'md:'`, `'dark:'`, `'focus:'`, `'aria-[current=true]:'`, `'placeholder:'`.
- Keys can be nested. `{ 'dark:': { 'focus:': '…' } }` means "focus in dark mode".
- A value is a text, or a list of texts when it is long. It may name other shortcuts.

Three keys from `vunor/theme` replace the plain `'hover:'`:

| Key             | Use it                                                                                              |
| --------------- | --------------------------------------------------------------------------------------------------- |
| `whenHover`     | For hover. On a touch screen it stands aside: there, a plain `hover:` would stay on after a tap     |
| `whenHoverIdle` | For hover next to an `'active:'` key. It ends while the element is pressed, so that the press shows |
| `whenEnabled`   | Around both, when the element can be disabled                                                       |

They are constants, so they stand in square brackets: `[whenHover]: '…'`.

### A pill button

@code shortcuts/pill.ts

@example shortcuts/Pill

It is built from Vunor's own shortcuts. `press` makes it shrink a little when pressed. The colour comes from the scope, not from the shortcut.

### A row in a list

@code shortcuts/row.ts

@example shortcuts/Row

`bg-current-hover` is the ground one step deeper than the layer around it. `disabled-soft` fades a disabled row. `fw-$bold` is the [bold weight](/guide/typography#the-styles) of the text style.

### A status chip

@code shortcuts/chip.ts

@example shortcuts/Chip

`surface-100` brings the colours for both modes, so the shortcut needs no `'dark:'` key.

### A field with a line

@code shortcuts/field.ts

@example shortcuts/Field

Here `'dark:'` holds a key of its own for focus. Without it, the dark border would also win while the field has the focus.

## When not to write one

For a single element, write the classes on it. They win over the classes that a shortcut has under `''`:

```html
<button class="scope-primary c8-filled btn rounded-full">Save</button>
```

A background colour written this way, such as `bg-black`, also wins over the shortcut's hover and press colours: the button then no longer reacts.

## Pitfalls

- `'dark'` without the colon does nothing useful: it is glued to each class, `darkbg-black`.
- If your name is also one of [Vunor's](/reference/shortcuts), the two are [merged](/guide/custom-styles). Give yours another name if you don't want that.
- UnoCSS alone does not understand these objects. Pass them through `vunorShortcuts()`, or nothing comes out.

## Next steps

- [Change and Merge Shortcuts](/guide/custom-styles): add to Vunor's styles, or to those of a library.
- [Names of all ready styles](/reference/shortcuts)
- [Buttons](/guide/buttons) and [Forms](/guide/forms)
