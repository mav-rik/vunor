# Shortcuts: c8, i8, and customization — Vunor

The shortcut object system that powers every Vunor component, the `c8-*` (clickable) and `i8-*` (input) systems, and how to extend or override either from your own code.

## Why shortcut objects

UnoCSS shortcuts are flat strings. That works for two-line cases but quickly becomes unreadable when a component needs base classes plus hover, focus-visible, dark, disabled, data-state, and parent-selector variants — which is everything a real component needs.

Vunor wraps UnoCSS shortcuts in a structured nested object so:

- Each variant has its own key.
- Two shortcut objects with the same name are **merged**: the later one's classes are appended.
- You can **surgically override** a single variant — say the `:hover` of `c8-filled` — without having to copy and re-write the whole shortcut: append to it, clear it with `''`, or replace it with `replaceShortcut` (0.5.2+).

```ts
import { defineShortcuts } from 'vunor/theme'

defineShortcuts({
  'btn': {
    '': 'h-fingertip flex items-center px-$m gap-$xs select-none fw-bold',
    'hover:': 'bg-current/05',
    'focus-visible:': 'outline outline-current/40',
    'dark:': 'text-white',
    '[&.btn-round]:': 'px-fingertip-half rounded-fingertip-half',
    'disabled:': 'opacity-80 cursor-not-allowed',
    '[&>span]:data-[loading]:': 'opacity-0 pointer-events-none',
  },
})
```

The keys are **variant prefixes** that get prepended to every class in the value. The empty string `''` is the base (no-prefix). Nested objects compose deeper:

```ts
defineShortcuts({
  'my-btn': {
    '': 'current-bg-scope-color-500 text-white rounded-base',
    'dark:': {
      '': 'text-white/90',
      'hover:': 'current-bg-scope-color-400',
      // → "dark:text-white/90 dark:hover:current-bg-scope-color-400"
    },
    'hover:': 'current-bg-scope-color-600',
  },
})
```

## API

```ts
import {
  defineShortcuts,        // type-safe object builder (no-op at runtime)
  toUnoShortcut,          // flatten one shortcut object to a UnoCSS string
  mergeVunorShortcuts,    // merge an array of shortcut maps (later classes appended)
  replaceShortcut,        // mark a value: replaces its key instead of merging (name 0.4.4+, variant key 0.5.2+)
  vunorShortcuts,         // produce the final Record<string,string> for unocss config
  rawVunorShortcuts,      // [i8, c8, ...componentShortcuts] — pre-merge
  mergedVunorShortcuts,   // result of mergeVunorShortcuts(rawVunorShortcuts)
  whenEnabled,            // variant-prefix key: not disabled (the shared disabled definition)
  whenDisabled,           // variant-prefix key: disabled
  whenHover,              // variant-prefix key: hover only where the primary input can hover
  whenHoverIdle,          // same, and stands aside while :active (use next to an active: paint)
  whenCanHover,           // bare (hover: hover) media prefix, for custom hover selectors
} from 'vunor/theme'
```

### `vunorShortcuts(overrides?, baseShortcuts?)`

What goes in your unocss config. Returns `Record<string, string>` of every Vunor shortcut, optionally merged with your overrides on top.

```ts
import { vunorShortcuts, defineShortcuts } from 'vunor/theme'

const myOverrides = defineShortcuts({
  'c8-filled': { '': 'rounded-full' },         // only base; hover/dark/focus untouched
  'btn': { '': 'uppercase tracking-wider' },   // every Vunor button now uppercase
})

export default defineConfig({
  presets: [presetVunor()],
  shortcuts: [vunorShortcuts(myOverrides)],
})
```

The merge appends: the override `'c8-filled': { '': 'rounded-full' }` adds `rounded-full` to `c8-filled`'s base classes; every other variant in the original (hover, dark, active, focus-visible, etc.) survives.

### `mergeVunorShortcuts([a, b, c])`

Merges an array of shortcut objects: for a name defined more than once, the later entry's classes are appended after all earlier ones. Use this when composing multiple custom shortcut maps before passing to `vunorShortcuts`.

| Later value at a key (name or variant) | Effect on the earlier classes under that key |
|---|---|
| classes (string, array or object) | kept; the new classes are appended after them |
| `''` or `[]` (0.5.2+) | dropped — the variant (on a name: the whole shortcut) is cleared |
| [`replaceShortcut(value)`](#replaceshortcutvalue) | dropped; `value`'s classes are appended under the key |

- A key path (nested keys joined, e.g. `` `${whenEnabled}active:` ``) covers every earlier class whose variants start with it: `'dark:': ''` also drops `dark:hover:…`, written under nested keys or as flat `dark:…` classes in a string.
- Later lists append after a cleared or replaced key, and the clear/replacement survives a merge: `vunorShortcuts(mergeVunorShortcuts([x, y]))` still clears/replaces the built-in key when `x` or `y` does.

```ts
const all = mergeVunorShortcuts([baseTokens, themeOverrides, brandOverrides])
shortcuts: [vunorShortcuts(all)]
```

### `replaceShortcut(value)`

Marks a value so it **replaces** the earlier classes of its key instead of merging into them: on a shortcut name (0.4.4+) the whole shortcut, on a variant key (0.5.2+) only that variant. Takes any entry form: string, array or shortcut object.

```ts
import { defineShortcuts, replaceShortcut, vunorShortcuts, whenEnabled } from 'vunor/theme'

vunorShortcuts(defineShortcuts({
  'press': replaceShortcut({ 'active:': 'scale-95' }),  // vunor's press dropped; only this remains
  'c8-filled': {
    '': 'rounded-full',                                 // unmarked: still merges into vunor's
    'dark:': '',                                        // dark-mode rim cleared (0.5.2+)
    [whenEnabled]: { 'active:': replaceShortcut('current-bg-scope-color-900') }, // press paint swapped (0.5.2+)
  },
}))
```

An unmarked app shortcut with a built-in name is **merged** into the built-in. When a vunor release adds a name the app already uses (`press` in 0.4.2), mark the app's entry or rename it. Key paths and merge order: see the table under [`mergeVunorShortcuts`](#mergevunorshortcutsa-b-c).

### `toUnoShortcut(obj)`

Flattens one shortcut object to its UnoCSS string. Useful for inspection or for building dynamic shortcuts at runtime.

```ts
toUnoShortcut({
  '': 'flex items-center',
  'hover:': 'bg-blue-100',
})
// → "flex items-center hover:bg-blue-100"
```

### `defineShortcuts(obj)`

Returns the object as-is, but with a typed signature (`TVunorShortcut`). Pure type-safety helper.

### Breakpoint keys

A breakpoint is a variant prefix like any other: write the key **with the colon** (`'md:'`, `'lg:'`, `'lt-md:'`). It nests both ways and can wrap other shortcuts.

```ts
defineShortcuts({
  'my-panel': {
    '': 'flex flex-col gap-$s',
    'md:': { '': 'flex-row gap-$m', 'dark:': 'bg-black' }, // → md:flex-row md:gap-$m md:dark:bg-black
  },
  'my-action': { '': 'c8-flat btn', 'md:': 'btn-square' }, // md:btn-square
})
```

There is no `{ base, md }` spelling: `''` is the base, `'md:'` the breakpoint. A key without the colon (`'md'`) glues onto each class (`mdflex-row`) and emits nothing.

### Hover keys (touch-safe)

| # | Rule |
|---|------|
| 1 | Every hover rule in vunor's shortcuts sits in `@media (hover: hover)` (the *primary* input can hover; `any-hover` is deliberately not used, it brings sticky hover back on hybrid devices): on a touch screen a tap does not leave a hover wash stuck on. Press (`:active`, `[data-active]`), `:focus-visible` and `[data-highlighted]` are not gated. |
| 2 | In your own shortcuts use `[whenHover]` instead of `'hover:'` to get the same gating. In a literal class, write `[@media(hover:hover)]:hover:bg-x`. |
| 3 | When the same shortcut also paints `active:`, use `[whenHoverIdle]`. The gated block is emitted after the plain rules, so a gated `hover:` would beat the `active:` paint while the mouse presses; `whenHoverIdle` stops matching while pressed. |
| 4 | To override a c8 hover colour, write vunor's own key path: `'c8-filled': { [whenEnabled]: { [whenHoverIdle]: '…' } }`. It merges into vunor's rule and wins. Any other shape compiles to a separate, less specific rule and **loses**, including the vunor 0.4.1 shape `{ [whenEnabled]: { 'hover:': '…' } }` and a bare `[whenHoverIdle]` key. |

```ts
import { defineShortcuts, whenHover, whenHoverIdle } from 'vunor/theme'

defineShortcuts({
  'my-row': { '': 'p-$s', [whenHover]: 'bg-current/05' },
  'my-tile': { [whenHoverIdle]: 'bg-current/10', 'active:': 'bg-current/20' },
})
```

## c8 — clickable styles

**`c8-*` is a color and state preset, not a button preset.** Each variant sets background, text, border-radius, and the hover / active / focus-visible / `[data-highlighted]` / `[data-active]` color transitions for an interactive surface in the active scope. It does **not** set `display`, `height`, `padding`, `gap`, `cursor`, or typography — that's the consumer's job.

For a working button, either use `<VuButton>` (which composes `btn` for you) or pair `c8-*` with the public `btn` shortcut on a hand-rolled `<button>` / `<a>` / `<router-link>` (see [Minimum working button](#minimum-working-button) below).

c8 also requires an active **scope** on the element or any ancestor. Without one, `--scope-color-*` and `--current-*` fall back to the preflight neutral defaults — usable but generic. To make a c8 button look "primary", put `scope-primary` on the button (or any ancestor); to flip it to destructive, switch the scope to `scope-error`. The button class never changes.

### Variants

| Class | Paints | Use for |
|-------|--------|---------|
| `c8-filled` | `bg: scope-color-600`, `text: white`. Hover → `scope-color-700`, active → `scope-color-800`, in light and dark mode; dark mode adds a 1px inset rim in `scope-color-500`. With the default palette white text reaches WCAG AA (4.5:1) on all three fills for every palette colour. | Primary CTA |
| `c8-flat` | `bg: transparent`, `text: current` (scoped). Hover `bg: current/10`, active `bg: current/15`. | Secondary / ghost action |
| `c8-outlined` | `bg: transparent`, `border: current`, `text: current`. Hover `bg: current/10`, active `bg: current/15`. | Outline CTA |
| `c8-light` | `bg: current/10` (10% scope-500), `text: current`. Hover `bg: current/20`, active `bg: current/30`. | Soft info / positive |
| `c8-chrome` | Composes `surface-0` (so bg / text / icon / border match a `surface-0` block exactly), hover and selected `bg` of `layer-1`, active `bg` of `layer-2` (`scope-light-1` / `-2`, `scope-dark-1` / `-2`, counted from the other end with `layers.reverseLight` / `reverseDark`). Stays visually neutral because `surface-0` uses the layer-0 background and `scope-color-100` / `800`, which are near-grey in every scope. | Secondary chrome (Cancel, Select all, None) that **must stay neutral** next to a scoped primary CTA |
| `c8-flat-selected` | Selected emphasis on `c8-flat` — auto-applied when the element has `data-selected="true"`, `aria-selected="true"`, `aria-pressed="true"`, or `data-on="true"` | Tabs, segmented controls, menu items, toggle buttons |

Each variant additionally pre-wires:

- `:hover`, `:focus-visible`, `[data-highlighted]` → light hover state (`:hover` only where the primary input can hover, see [Hover keys](#hover-keys-touch-safe))
- `:active`, `[data-active]` → pressed state
- a disabled gate: `:hover`, `[data-highlighted]`, `:active` and `[data-active]` do not paint on a disabled element
- `dark:` swaps for legibility

**What counts as disabled.** One definition, shared by the c8 gate, `disabled-soft` and `btn`: `:disabled`, `[disabled]`, `[aria-disabled="true"]`, or `[data-disabled]` (any attribute value). Mark a hand-rolled clickable with any one of them — `aria-disabled="true"` is the pattern for a control that stays focusable.

| # | Rule |
|---|------|
| 1 | `:focus-visible` is **not** gated. An `aria-disabled` element can still take focus, and the hover wash is the only focus indicator c8 draws, so keyboard focus still paints it. Native `disabled` elements can't take focus, so they never show it. |
| 2 | Selected states (`data-selected`, `aria-selected`, `aria-pressed`, `data-on`) are **not** gated: a selected item that is also disabled keeps looking selected. |
| 3 | `c8-*-hover` / `c8-*-active` are plain paint with no gate of their own. Composing one yourself (`'x': 'hover:c8-flat-hover'`) gets no disabled exclusion — compose the whole `c8-*` family instead. |
| 4 | Don't pin `--current-bg` or `bg-current/*` under `aria-disabled:hover:` to cancel the wash. The gate already covers `aria-disabled`, so the pin is dead weight. |
| 5 | Up to vunor 0.3.0 the gate compiled to a selector that matched everything, so even native `disabled` c8 elements tinted on hover. |
| 6 | The dark-mode rim is a `ring-inset` box-shadow, so it composes with `shadow-*`. With a palette you tuned yourself, check white against your colours' 600–800 (e.g. `preserveInputColor: true` + `good: '#22c55e'` → `good-600` 4.18:1). Up to vunor 0.4.1 `c8-filled` rested on 500 and lightened on dark-mode hover/press. |

**Pre-0.4.2 `c8-filled` fills.** The 600 / 700 / 800 ladder is the default since 0.4.2. To bring back the 0.4.1 fills (500 at rest; 600 hover and 700 press, 400 and 300 in dark mode), append three entries. Each appended class is a `current-bg-*` like vunor's own, and a later class of the same utility wins, so no `replaceShortcut`:

```ts
vunorShortcuts(defineShortcuts({
  'c8-filled': { '': 'current-bg-scope-color-500' },
  'c8-filled-hover': { '': 'current-bg-scope-color-600', 'dark:': 'current-bg-scope-color-400' },
  'c8-filled-active': { '': 'current-bg-scope-color-700', 'dark:': 'current-bg-scope-color-300' },
}))
```

Add `'dark:': ''` to the `c8-filled` entry to drop the dark-mode rim too. With the default palette white text on these fills is below WCAG AA (3.4–4.1:1 at rest, 2.1–3.0:1 on the dark-mode hover/press fills).

`[data-highlighted]` and `[data-active]` are populated by **reka-ui primitives** (menu items, listbox/select items, combobox items) so c8 transitions react to keyboard navigation as well as mouse hover. On a plain `<button>`, only the `:hover` / `:focus-visible` / `:active` portions trigger; the `[data-…]` rules sit dormant. `c8-flat-selected` similarly needs a primitive that toggles `data-selected` (e.g. `<MenuItem>`); plain buttons can opt in manually with `aria-pressed="true"`, or by stacking the class on the base: `class="c8-flat c8-flat-selected"` (likewise `c8-chrome c8-chrome-selected`, also on a shortcut that composes the base) looks exactly like the attribute, and the stacked class wins over its base regardless of CSS order. An alias of the state class (`'my-active': 'c8-flat-selected'`) does not stack that way; use the attribute there.

> **Note on tabs:** reka-ui's `<TabsTrigger>` uses `data-state="active"`, **not** `data-selected`. `c8-flat-selected` does **not** style tab triggers — the dedicated `tab` / `tabs-indicator` shortcuts (used by `<VuTabs>`) handle that. Use `c8-flat-selected` for menu items, segmented buttons, and toggle buttons.

> **`c8-chrome` vs. `scope-neutral c8-outlined`:** both produce a "neutral outlined" button. The difference is **scope independence** — `c8-outlined` reads from `--scope-color-*`, so its color follows whatever scope is above it (blue inside `scope-primary`, red inside `scope-error`). `c8-chrome` reads from `--scope-light-*` / `--scope-dark-*` / `grey-500`, which are nearly identical across all scopes, so a chrome button keeps the same neutral look in any context. Reach for `c8-chrome` when you have a scoped subtree (a primary-themed dialog, an error banner) and you want secondary actions inside it to **not** adopt that color. Use `c8-outlined` when you do want the outline to follow the scope.

### Minimum working button

`btn`, `btn-round`, `btn-square`, `btn-icon`, `btn-label` are **public layout primitives** as of vunor 0.2 — compose them on any hand-rolled clickable. Pair with one `c8-*` for color/state and a `scope-*` for theming.

```html
<!-- Text button -->
<button class="scope-primary c8-filled btn cursor-pointer">Save</button>

<!-- Icon-only square button -->
<button class="c8-flat btn btn-square cursor-pointer">
  <VuIcon name="i--close" class="btn-icon" />
</button>

<!-- Icon + label -->
<button class="scope-primary c8-filled btn cursor-pointer">
  <VuIcon name="i--save" class="btn-icon btn-icon-left" />
  <span class="btn-label">Save</span>
</button>

<!-- Link styled as flat button -->
<a href="#" class="c8-flat btn">Link</a>
```

`btn-label` keeps its text on one line. In a button with a bounded width (`w-full` in a narrow column, `max-w-*`) a longer label shrinks and ends in an ellipsis instead of running out of the button (since 0.5.0).

`<VuButton>` is a thin wrapper that bundles these classes for you so you only have to pick the c8 variant:

```html
<VuButton class="scope-primary c8-filled" label="Save" />
<VuButton class="scope-error c8-flat" icon="i--trash" />
```

#### Aliasing `btn` into your own shortcut

`btn-round` and `btn-square` carry their own geometry, so you can fold them into a shortcut of your own and still get the right shape:

```ts
defineShortcuts({ 'my-icon-btn': 'scope-neutral c8-chrome btn btn-square' })
```

Write the modifier *after* `btn` — within one shortcut the later utility wins.

What a modifier has to say to the label and icon *children* travels as an inherited custom property, so it survives aliasing too, and works on a hand-rolled button that has no `group/btn`:

| variable | fallback | set by |
|----------|----------|--------|
| `--btn-label-display` | `revert` | `btn-square` → `none` |
| `--btn-icon-fs` | `1.25em` | `btn-square` → `1.5em` |
| `--btn-icon-ml` / `--btn-icon-mr` | `0` | `btn-round` → `-0.5em`; `btn-square` → `0` |

`btn-label`, `btn-icon`, `btn-icon-left` and `btn-icon-right` each read their variable, so you can override one from anywhere in the tree:

```html
<!-- a square button that keeps its label anyway -->
<button class="btn btn-square [--btn-label-display:block] w-auto px-$m">…</button>
```

> **Upgrading.** Both halves of this composition used to be keyed on literal class names, so neither survived an alias, and the label/icon half additionally required `group/btn` on the button — which the hand-rolled examples on this page never had, so outside `<VuButton>` the label never hid and the icon never enlarged. 0.2.2 moved the geometry into the modifier bodies; 0.3.0 moved the label/icon rules onto the variables above. If you overrode `btn-label`'s or `btn-icon`'s `group-[.btn-*]/btn:` variant keys through `mergeVunorShortcuts`, move those overrides to the variables.
>
> Before 0.2, `btn` was not public and the same button needed the inline layout glue `inline-flex items-center justify-center h-fingertip-m px-$m gap-$xs font-500 cursor-pointer`. Replace with `btn`.

## i8 — input styles

**`i8-*` is a set of cooperating shortcuts, not a single class.** Like c8, none of them set the actual `<input>` styling on their own — you compose a wrapper, the input, and any decoration sub-classes together. `<VuInput>` does this composition for you; if you build inputs by hand, you wire the parts yourself.

i8 also requires an active **scope** for its color states (focus highlight, error state, hint colors). Without one, the preflight neutral defaults are used.

### Wrapper vs. leaf classes

Two roles to keep straight:

- **Wrapper** — applied to the container that holds the input plus its label, icons, hint. `i8` is the wrapper.
- **Leaf** — applied directly to the actual `<input>` / `<textarea>` / `<label>` / decoration node.

| Class | Role | Element |
|-------|------|---------|
| `i8` | Wrapper | container `<div>` (`h-fingertip`, flex layout, icon scoping, focus-within & error coloring) |
| `i8-flat` / `i8-filled` / `i8-round` | Wrapper variant | added next to `i8` to pick a visual style |
| `i8-input` | Leaf | the `<input>` itself |
| `i8-textarea` | Leaf | the `<textarea>` itself |
| `i8-label` | Leaf | floating label that collapses on focus |
| `i8-label-wrapper` | Wrapper-helper | positioning container for the label |
| `i8-stack-label` | Modifier | switches label to above-input position |
| `i8-hint` / `i8-counter` | Leaf | hint text / character counter under the input |
| `i8-hint-wrapper` / `i8-hint-wrapper-stack` | Wrapper-helper | layout for hint + counter row |
| `i8-prepend` / `i8-append` | Leaf | icons/text inside the border |
| `i8-before` / `i8-after` | Leaf | icons/text outside the border |
| `i8-underline` | Leaf | bottom underline used by `i8-flat` |
| `i8-loading` | Leaf | inline loading indicator slot |
| `i8-icon-wrap` / `i8-icon-clickable` | Leaf | icon container, clickable variant |
| `segmented` | Modifier | joins adjacent inputs into one visual unit |

### Three visual variants

| Class | Look |
|-------|------|
| `i8-flat` | Bottom-border underline only (minimal, material-style) |
| `i8-filled` | Background fill + thin border + soft outline on focus |
| `i8-round` | Pill-shaped (`rounded-fingertip-half`) variant of filled |

Pick one and add it to the wrapper next to `i8`.

### Minimum working input

```html
<div class="i8 i8-filled group/i8">
  <input class="i8-input" type="text" />
</div>
```

The wrapper carries `group/i8` because `i8-input`, `i8-label`, `i8-underline`, and the error rules use `group-[…]/i8:` selectors to react to focus, value presence, label presence, and `data-error` on the wrapper. Without `group/i8` the input renders, but focus highlight, error coloring, and floating-label transitions don't fire.

With label, hint, and a leading icon:

```html
<div class="i8 i8-filled group/i8">
  <span class="i8-prepend"><VuIcon name="i--search" /></span>
  <div class="i8-label-wrapper">
    <input class="i8-input" type="text" placeholder=" " />
    <label class="i8-label">Search</label>
  </div>
  <div class="i8-hint-wrapper"><span class="i8-hint">Try "vunor"</span></div>
</div>
```

`<VuInput iconBefore="i--search" label="Search" hint='Try "vunor"' />` produces the same composition automatically (and adds `group/i8` for you).

### i8 low-level rules — the apply layer

`i8-border-*`, `i8-bg-*`, `i8-outline-*` are **rules** (not shortcuts) that *set* CSS variables. `i8-apply-border` / `i8-apply-bg` / `i8-apply-outline` are the rules that *consume* those variables and emit actual `border`/`background`/`outline` CSS. The wrapper variants (`i8-filled`, `i8-flat`, `i8-round`) call the apply rules internally — that's how they paint.

You can use them directly in two situations:

**1. Tweak a wrapper without touching the shortcut.**

```html
<div class="i8 i8-filled
            i8-border-2px              /* --i8-border-width: 2px */
            i8-border-scope-color-500  /* --i8-border-color: --scope-color-500 */
            i8-bg-transparent          /* --i8-bg-color: 0 */
            i8-outline-opacity-30      /* --i8-outline-opacity: 0.3 */
            ">…</div>
```

**2. Paint i8 colors directly onto a standalone `<input>` without the `.i8` wrapper.**

When you don't want the extra wrapper `<div>` around every `<input>` (e.g. simple search box, inline rename field, custom layout), use the public **`i8-bare`** shortcut. It bundles border + bg + outline + focus highlight + placeholder color + `data-error` reaction. Padding, height, and radius stay external.

```html
<input class="i8-bare h-fingertip-m px-$m" placeholder="search…" />

<input class="scope-primary i8-bare h-fingertip-s px-$m rounded-fingertip-half" />

<input class="i8-bare h-fingertip-m px-$m" data-error="true" placeholder="errored" />
```

For the rare case `i8-bare`'s defaults don't fit, the underlying apply-rules are still available — compose them yourself like the wrapper does:

```html
<input
  class="i8-input
         i8-bg-scope-light-1 i8-apply-bg
         i8-border-scope-color-300 i8-apply-border
         current-outline-hl i8-apply-outline
         h-fingertip rounded-base px-$m"
/>
```

The same low-level recipe powers `i8-bare` itself and any custom `i8-*` design variants (see [Pattern 5](#pattern-5--extend-i8-with-a-custom-design-variant)).

Full rule reference in [rules.md](rules.md).

## Built-in shortcuts catalog

These are the named shortcuts every `vunorShortcuts()` call ships:

| Group | Shortcuts |
|-------|----------|
| **Public primitives** *(compose on hand-rolled elements)* | `btn`, `btn-round`, `btn-square`, `btn-label`, `btn-icon`, `menu-root`, `menu-item`, `popup-card`, `i8-bare`, `disabled-soft`, `press` |
| `c8` | `c8-filled`, `c8-filled-hover`, `c8-filled-active`, `c8-flat`, `c8-flat-hover`, `c8-flat-active`, `c8-flat-selected`, `c8-outlined`, `c8-outlined-hover`, `c8-outlined-active`, `c8-light`, `c8-light-hover`, `c8-light-active`, `c8-chrome`, `c8-chrome-hover`, `c8-chrome-active`, `c8-chrome-selected` |
| `i8` | `i8`, `i8-input`, `i8-textarea`, `i8-input-wrapper`, `i8-ta-wrapper`, `i8-label`, `i8-label-wrapper`, `i8-stack-label`, `i8-hint`, `i8-counter`, `i8-hint-wrapper`, `i8-hint-wrapper-stack`, `i8-prepend`, `i8-append`, `i8-before`, `i8-after`, `i8-icon-wrap`, `i8-icon-clickable`, `i8-loading`, `i8-underline`, `segmented` |
| Card | `card` |
| Checkbox | `checkbox-root`, `checkbox`, `checkbox-indicator`, `checkbox-icon`, `checkbox-label` |
| RadioGroup | `rb-container`, `rb-label`, `rb-root`, `rb-row`, `rb-item-wrapper`, `rb-item`, `rb-item-indicator`, `rb-item-label` |
| Select | `select-content`, `select-item`, `select-grp-label`, `select-separator`, `select-prepend`, `select-append`, `select-loading` |
| Combobox | `combobox-content`, `combobox-item`, `combobox-empty`, `combobox-grp-label` |
| Slider | `slider`, `slider-track`, `slider-range`, `slider-thumb`, `slider-label` |
| Tabs | `tabs-indicator`, `tab` |
| Dialog | `dialog-overlay`, `dialog-card`, `dialog-header`, `dialog-title`, `dialog-close`, `dialog-footer` |
| Calendar | `calendar-root`, `calendar-header`, `calendar-month-grid`, `calendar-grid-row`, `calendar-cell` |
| Loading | `loading-indicator`, `loading-indicator-wrapper`, `inner-loading`, `loading-indicator-ring` |
| Toast | `toast-root`, `toasts-viewport` |
| Progress | `progress-bar` |
| Misc | `shadow-popup` |

**Public primitives** are layout/surface/state shortcuts you can compose on any hand-rolled element. Components like `<VuButton>`/`<VuMenu>`/`<VuInput>` use them internally — but you don't need the component to use the primitive.

| Primitive | Use for |
|-----------|---------|
| `btn`, `btn-round`, `btn-square`, `btn-icon`, `btn-label` | Layout glue for clickables — pair with `c8-*` for color and `scope-*` for theming. |
| `menu-root`, `menu-item` | Reka-ui-shaped menu rows — composes `c8-flat` for hover/highlighted/selected states. |
| `popup-card` | Surface chrome for hand-rolled popovers / listboxes — partner of `dialog-card`. |
| `i8-bare` | Standalone `<input>` styling without the `i8` wrapper `<div>`. |
| `press` | Press feedback for any clickable (list rows, tiles, cards, buttons): an enabled element shrinks to `scale: var(--press-scale, 0.97)` while `:active`, on touch and mouse. Ignores `data-active` on purpose: Reka UI and vunor use it for "current" (selected tab, pressed toggle, checked radio, open popover trigger), so a scale there would stick. Uses the `scale` property, so it stacks with translate/rotate utilities. Sets no transition (add `[transition-property:scale] duration-150`; `transition-[scale]` generates no CSS) and clears the iOS tap highlight. |
| `disabled-soft` | Visually disabled treatment (opacity-40 + not-allowed) on the [shared disabled definition](#c8--clickable-styles). Works as a literal class and inside a shortcut body. It replaces `btn`'s opacity-80 whether both are literal classes on the element or composed in one alias shortcut (`'x': 'btn disabled-soft'`, either order): `btn`'s disabled opacity is a zero-specificity default, so `disabled-soft` or a `disabled:opacity-*` utility always wins (vunor ≤ 0.3.1: inside an alias `btn`'s 0.8 won in either order). Requires `vunorShortcuts()` in `shortcuts` (vunor ≤ 0.3.0: the literal class emitted no CSS; only composing it in a shortcut worked). |

## Override patterns

### Pattern 1 — change one variant only

```ts
const overrides = defineShortcuts({
  'c8-filled': {
    '': 'rounded-full',       // base classes get appended; everything else preserved
  },
})
shortcuts: [vunorShortcuts(overrides)]
```

After merge, `c8-filled` still has its hover/active/dark variants — only the base picks up `rounded-full` in addition to the original base.

### Pattern 2 — replace a variant entirely

`mergeVunorShortcuts` concatenates strings. To *replace* a variant's paint, write vunor's own key path so your classes land after the original in the same rule:

```ts
defineShortcuts({
  'c8-filled': {
    [whenEnabled]: { [whenHoverIdle]: 'current-bg-scope-color-900' },  // appended after the original hover
  },
})
```

A plain `'hover:'` key does not merge into the c8 hover rule and loses (see [Hover keys](#hover-keys-touch-safe), rule 4).

A single variant can't be wiped. To replace the whole shortcut, mark your entry with [`replaceShortcut`](#replaceshortcutvalue), or define your own version at a different name and use that.

### Pattern 3 — add a brand-new shortcut

```ts
defineShortcuts({
  'badge': {
    '': 'inline-flex items-center px-$xs py-$xxs text-caption rounded-full bg-scope-color-100 text-scope-color-900',
    'dark:': 'bg-scope-dark-2 text-scope-light-1',
  },
  'badge-outline': {
    '': 'badge border border-current/40 bg-transparent',
  },
})
```

```html
<span class="scope-good badge">approved</span>
<span class="scope-error badge-outline">denied</span>
```

### Pattern 4 — restyle every Vunor button

```ts
defineShortcuts({
  'btn': {
    '': 'tracking-wide rounded-base',  // bigger letter-spacing, force base radius
  },
})
```

Affects `<VuButton>` and anything else carrying the `btn` class.

### Pattern 5 — extend i8 with a custom design variant

`i8`'s nested object uses CSS-attribute selectors so adding a new design variant is a matter of registering a sibling key:

```ts
defineShortcuts({
  'i8': {
    '[&.i8-glass]:': {
      '': 'i8-apply-bg current-outline-hl rounded-$s i8-apply-border backdrop-blur',
      'data-[active=true]:': 'current-border-hl outline i8-apply-outline',
      'focus-within:': 'current-border-hl outline i8-apply-outline',
    },
  },
})
```

Then pass `design="glass"` (or just `class="i8-glass"`) on a `<VuInput>` to opt in.

### Pattern 6 — customize via UnoCSS theme + Vunor shortcuts together

For the deepest customizations, combine theme-level changes (colors, fingertip, baseRadius — see [theme.md](theme.md)) with shortcut-level overrides:

```ts
presetVunor({
  baseRadius: '0.25em',                   // tighter corners everywhere
  fingertip: { m: '2.5em' },              // smaller default touch target
  palette: { colors: { primary: '#…' } }, // brand color
})

vunorShortcuts(defineShortcuts({
  'c8-filled': { '': 'tracking-wide font-medium' },  // brand button feel
  'card':      { '': 'shadow-sm' },                  // cards float
}))
```

That's the **idiom**: theme handles the mathematical scale (sizes, colors, radii); shortcuts handle the visual flourish (font weight, shadow, letter-spacing).

## When to use a shortcut vs. inline classes

| Choose shortcut when | Choose inline classes when |
|---------------------|----------------------------|
| Multiple components share the styling | One-off layout |
| You need variant logic (hover, dark, data-state) bundled | Base styles only |
| You want to skin Vunor components consistently | A page-specific tweak |
| The same combination appears in 3+ places | Truly unique element |

Don't paper over inline complexity with new shortcuts — only extract once you have repetition.

## Debugging FAQ

**"My c8 button is the wrong width or has no height."**
c8 doesn't set layout. Compose `inline-flex items-center h-fingertip-m px-$m` (or use `<VuButton>`). Don't try to "undo" a width c8 never set — `w-auto` does nothing useful here.

**"My c8 button has no padding / no gap between icon and label."**
Same reason — c8 doesn't set padding or gap. Add `px-$m gap-$xs` yourself, or switch to `<VuButton>`.

**"My c8 button has no color or only the neutral default."**
There's no active scope. Add `scope-primary` (or whichever scope you need) on the button or any ancestor. The preflight installs `scope-neutral` on `:root`, so you'll never see "nothing", but for brand color you must opt in.

**"My c8 hover works on a `<button>` but the `[data-highlighted]` style never fires."**
`[data-highlighted]` and `[data-active]` are populated by **reka-ui primitives** (menu items, listbox items, combobox items). Plain `<button>` only triggers the `:hover` / `:focus-visible` / `:active` portions of c8 — that's normal.

**"`c8-flat-selected` does nothing on my tabs."**
Tabs use `data-state="active"`, not `data-selected`. `c8-flat-selected` is for menu items, segmented buttons, and toggle buttons. For tab styling, use the dedicated `tab` / `tabs-indicator` shortcuts (used by `<VuTabs>`).

**"My standalone `<input>` has no border / background."**
Either wrap it in `<div class="i8 i8-filled group/i8">…</div>`, or paint colors directly with `i8-bg-* i8-apply-bg i8-border-* i8-apply-border` — the wrapper variants don't apply through the input element on their own.

**"My input doesn't show the focus highlight or error state."**
The `i8` wrapper must also carry `group/i8`. The focus / error / `data-has-value` styles are written as `group-[…]/i8:` selectors keyed on *data attributes* and need a named group ancestor. `<VuInput>` adds it automatically; if you compose i8 by hand, add `class="i8 i8-filled group/i8"`.

Padding and underline visibility no longer need it: since 0.3.0 the wrapper signals those to its children through inherited custom properties, which cross the DOM without a named group.

| variable | fallback | set by |
|----------|----------|--------|
| `--i8-pl` / `--i8-pr` | `0` | `i8-filled` → `$m`; `i8-round` → `fingertip-half` |
| `--i8-hint-px` | `0` | `i8-filled` → `$m`; `i8-round` → `fingertip-half` |
| `--i8-underline-display` | `revert` | `i8-filled` → `none` |

**"I aliased `i8 i8-filled` into one shortcut and the paddings work but the box is missing."**
`<VuInput>` puts the marker on an outer wrapper that has no `i8` and that *encloses the hint row*, so if the marker itself carried the background/border/radius that box would be drawn around the input **and** its hint. The box therefore stays on `i8`'s `[&.i8-filled]:` variant, which only matches when both names are literal classes on one element. Aliasing carries the signalling, not the look — write `class="i8 i8-filled"` for the look.

For the same reason `i8-flat` has no body at all (its only declaration *is* the border), and the `segmented` + `i8-round` positional overrides stay literal-class-only: they need two marker names on one element, which no single shortcut body can express.

**"I applied `i8` to the `<input>` itself and nothing works right."**
`i8` is a wrapper, not a leaf. Move it to a parent `<div>` (with `group/i8`) and put `i8-input` on the actual `<input>`.

**"I added an override and now the original variant is gone."**
`mergeVunorShortcuts` *concatenates* into existing variant strings, it doesn't replace. If a class disappeared, you most likely defined a **sibling shortcut** with the same name in a later `shortcuts` map *outside* `vunorShortcuts(overrides)` — that replaces the default. Pass it through `vunorShortcuts(overrides)` to merge instead.

## Gotchas

- Shortcut keys are **variant prefixes**, not pseudo-classes. The key `'hover:'` (with the colon!) prepends `hover:` to every class. Forgetting the colon makes UnoCSS read `hover` as a literal class.
- The empty key `''` is the base. Every shortcut needs one or it generates nothing for the no-prefix state.
- An appended class does not always win. UnoCSS orders a shortcut's utilities by its own rule order, not by class-string order: a later class of the same utility wins (`rounded-full` over `rounded-base`, `bg-*` over `bg-*`), but between different utilities the rule order decides (`px-4` beats `p-2`, `flex` beats `block`, whichever is last). If the appended class has no effect, append the utility that wins (`px-2` against `px-4`), mark the class important (`!p-2`) or use `replaceShortcut`.
- Merge concatenates. `'c8-filled': { '': 'rounded-full' }` *adds* `rounded-full` to the base, it doesn't replace what's there. To "remove" a class, change the underlying tokens (e.g. set `baseRadius`), replace the whole shortcut with `replaceShortcut`, or define a sibling shortcut you opt into.
- An app shortcut whose name matches a built-in one is merged into it, also when a later vunor release adds that name. Mark the app's entry with `replaceShortcut` (or rename it) — see [`replaceShortcut`](#replaceshortcutvalue).
- The c8/i8 systems consume `--scope-color-*` and `--current-*`. Without an active `scope-*`, they fall back to the preflight's neutral defaults — usable but generic.
- `c8-filled` goes one shade darker on hover and another on press, in both modes, so its white text stays above 4.5:1. The other c8 variants step a `current/*` opacity (flat, outlined, light) or a layer shade (chrome).
- A same-name shortcut in a **later** UnoCSS `shortcuts` map (outside `vunorShortcuts`) replaces the built-in one, because UnoCSS lets later maps win — `shortcuts: [vunorShortcuts(mine), { press: '…' }]` is the plain-UnoCSS alternative to `replaceShortcut` (in an earlier map, vunor's wins).
