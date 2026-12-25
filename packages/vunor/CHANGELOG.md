# Changelog

## 0.7.1

### Added

- `require()` loads `vunor/theme` and `vunor/palette`, on Node 20.19, 22.12 or later. Before, it failed with `ERR_PACKAGE_PATH_NOT_EXPORTED`. The generated CSS is the same as in 0.7.0.

## 0.7.0

### Changed

- Text is easier to read. Labels, hints, counters, error messages, the text of `surface-300` to `surface-600`, `c8-outlined`, `c8-light` and selected `c8-flat` / `c8-chrome` items now have a contrast of 4.5:1 or more with their background, on `layer-0` to `layer-4`, in light and dark mode, with the default palette. They are one or two shades darker in light mode and one shade lighter in dark mode:

  | Class                                                                                 | Light mode                        | Dark mode                               |
  | ------------------------------------------------------------------------------------- | --------------------------------- | --------------------------------------- |
  | `i8-label` of a filled field, `i8-hint`, `i8-counter`, `rb-label`, `select-grp-label` | `grey-400` → `grey-700`           | `grey-400` stays                        |
  | Placeholder of `i8-bare`, `i8-input`, `i8-textarea`, empty parts of a date            | → black at 56%                    | → `grey-400`                            |
  | `i8-label` in an empty field, where the value will be                                 | `grey-400` → black at 56%         | `grey-400` stays                        |
  | Text and icon of `surface-600`                                                        | 100 → white                       | 900 stays                               |
  | Text and icon of `surface-300`                                                        | 900 stays                         | 100 → white                             |
  | Text and icon of `surface-400`, `surface-500`                                         | 50 → black                        | 50 → black                              |
  | Text and icon of `c8-outlined`, `c8-flat-selected`, `c8-chrome-selected`              | 500 → 700                         | 400 → 300                               |
  | Border of `c8-outlined`                                                               | 500 → 600                         | 500 → 400                               |
  | Text and icon of `c8-light`                                                           | 500 → 700, on hover and press 800 | 400 → 300, on hover and press 200       |
  | Checked `select-item`, focused part of a date                                         | 500 → 700                         | 500 → 300                               |
  | `text-current-hl` on `surface-100`                                                    | 700 stays                         | 300 → 200                               |
  | `text-current-muted` where a `scope-*` is set below or on the layer                   | `grey-500` → `grey-700`           | `grey-500` → `grey-400` below the layer |

  The text of `c8-outlined` is no longer 80% opaque. The hover wash of `c8-flat`, `c8-outlined` and the background of `c8-light` are 9% instead of 10%, and selected text in a field has shade 600 behind it.

- Placeholders and the label of an empty field are paler than a typed value. Black at 56% looks like `grey-600` on `layer-0` and gets darker with the layer below it, so it keeps 4.5:1 on all five. In a field with a value the label takes its `grey-700` from a rule of its own, so an app that gives `i8-label` another colour has to set it with `!`, as in `text-primary-700!`.

- An accent text painted by hand with `rgb(var(--current-hl-text))` should read `var(--current-hl-surface, var(--current-hl-text))`: `surface-100` sets the first one in dark mode.
- `--current-border` has a default on `:root`, the grey of the default border. A field outside of a `layer-*` had a black border.

### Added

- `TVunorPresetOptions`, the type of all options of `presetVunor()`, for a theme in a file of its own.
- `cardSpacingFactor` takes one of its two numbers alone.
- `palette.surfaces` takes the type of an imported JSON file. A surface that does not have six classes stops with a message.
- The class `slider-value`: the number next to the label of a slider.

### Fixed

- With `typography.body.size`, the text of labels, checkboxes, radio buttons, list items and multi-line fields was made smaller or larger twice.
- `combobox-multi-items` no longer cuts off the lower part of letters.
- `date-picker-root` has the same `z-index` as every other popup.

## 0.6.0

### Breaking

**The Vue components are now in the package [`@vunor/vue`](https://github.com/mav-rik/vunor/tree/main/packages/vue#readme).** `vunor` contains the UnoCSS theme only. The components themselves have not changed.

**If your app uses the components**, make these three changes:

1. Install the new package next to `vunor`, both at 0.6: `pnpm add @vunor/vue@^0.6.0 vunor@^0.6.0`.
2. Add `presetVunorVue()` to `uno.config.ts`. **If you miss this step, nothing fails, but the components lose part of their CSS.**

   ```ts
   import { presetVunorVue } from '@vunor/vue/preset'
   import { defineConfig } from 'unocss'
   import { presetVunor, vunorShortcuts } from 'vunor/theme'

   export default defineConfig({
     presets: [presetVunor(), presetVunorVue()],
     shortcuts: [vunorShortcuts()],
   })
   ```

3. Change the imports. Tags in templates (`<VuButton>`) stay as they are.

   | 0.5                                                           | 0.6                                     |
   | ------------------------------------------------------------- | --------------------------------------- |
   | `vunor` (`useAppToasts`, `useCardPI`, `useInputPi`, …)        | `@vunor/vue`                            |
   | `vunor/Button` and every other component                      | `@vunor/vue/Button`, …                  |
   | `vunor/utils`                                                 | `@vunor/vue/utils`                      |
   | `vunor/vite`                                                  | `@vunor/vue/vite`                       |
   | `vunor/nuxt` (the `vunor` options key in `nuxt.config` stays) | `@vunor/vue/nuxt`                       |
   | `componentClasses`, `getComponentClasses` from `vunor/theme`  | the same names from `@vunor/vue/preset` |
   | everything else from `vunor/theme`                            | `vunor/theme`, no change                |

   If your Vite config names `vunor` (for example in `ssr.noExternal`), add `@vunor/vue` there.

**If your app uses only the theme**, change the version range of `vunor` to `^0.6.0`. Nothing else changes.

Also in `vunor`:

- `componentClasses` and `getComponentClasses` are no longer exported from `vunor/theme`; they are in `@vunor/vue/preset`.
- There is no root export: `import … from 'vunor'` does not resolve.
- `vue`, `reka-ui`, `@nuxt/kit` and `@nuxt/schema` are no longer peer dependencies. The only one left is `unocss`.

### Added

- `vunor/palette`: `generatePalette`, `colorToRgbWithOpacity` and `MIN_LIGHT_END`, the palette calculation without UnoCSS. It also runs in the browser.

## 0.5.4

### Fixed

- **The published package declares its licence.** `package.json` now carries `"license": "MIT"` (plus `author`, `repository` and `homepage`) and the package ships a `LICENSE` file; npm showed 0.5.3 and earlier as unlicensed.

## 0.5.3

### Fixed

- **A stacked state class wins over its base regardless of CSS order.** `class="c8-flat c8-flat-selected"` (and `c8-chrome c8-chrome-selected`, also on a shortcut that composes the base) now looks exactly like `class="c8-flat" aria-pressed="true"`, pressed and disabled included. Base and state class were one class each, so the order of their rules decided, and with an app's own shortcuts composing `c8-flat` the base's dark rule could come last: a selected item lost its scope colour in dark mode (white text and icon instead of `scope-color-400`). The attribute-driven states do not change. Each shortcut that composes `c8-flat` or `c8-chrome` adds two selectors to the CSS.

## 0.5.2

### Fixed

- **One variant of a shortcut can be cleared or replaced.** In `mergeVunorShortcuts` (and with it `vunorShortcuts()`) a later entry reaches each variant of an earlier shortcut of the same name, nested keys included:
  - `''` or `[]` at a key drops every earlier class under that key path: `vunorShortcuts(defineShortcuts({ 'c8-filled': { 'dark:': '' } }))` drops the dark-mode rim and keeps every other variant (it dropped nothing);
  - `replaceShortcut(value)` works on a variant key too: it drops the earlier classes under the key and adds its own, `{ 'c8-filled': { [whenEnabled]: { 'active:': replaceShortcut('current-bg-scope-color-900') } } }` (it had no effect there);
  - classes are appended after the earlier ones, as before; the generated shortcuts of an app that only appends do not change.

  A key path covers nested variants too (`'dark:': ''` also drops `dark:hover:…`), and a map composed with `mergeVunorShortcuts` keeps the clear or replacement: see [Clearing or Replacing One Variant](./README.md#clearing-or-replacing-one-variant).

- `toUnoShortcut` splits a value on any whitespace and skips empty values: a newline between classes no longer leaves the next class without its variant prefix, and an empty value or a double space no longer emits the bare prefix. An `undefined` value adds nothing (it threw in `toUnoShortcut` and removed the key in a merge).

## 0.5.1

### Changed (visual)

- **Popups sit one layer above the panels.** `popup-card` (and with it `<VuSelect>`'s dropdown, `select-content`) paints `layer-1` instead of `surface-0`, and so does `<VuDatePicker>`'s popup (`date-picker-root`, `layer-0` before). `surface-0` has the `layer-0` background, which is what an app normally gives its panels (cards, side sheets), so a menu over a panel had exactly the panel's colour. The popup's text is `layer-1`'s (`scope-dark-0` on light, `scope-light-0` in dark mode, one step stronger than before) and its border is `grey-400` at 20% in both modes (dark mode drew `scope-color-800` at 20%, which hardly showed). With `layers.reverseDark` / `reverseLight` it follows the orientation, as `layer-1` does.
- **`shadow-popup` can be seen in dark mode.** Dark mode draws `0 2px 8px rgba(0,0,0,0.5), 0 12px 36px rgba(0,0,0,0.7)`; the light shadow (black at 10–15%) was invisible on a dark layer. Everything that uses it gets the dark shadow: `popup-card`, `dialog-card` and `date-picker-root`. Light mode is unchanged.

To get the 0.5.0 look back, replace the three shortcuts:

```ts
vunorShortcuts(
  defineShortcuts({
    'popup-card': replaceShortcut(
      'surface-0 bg-current rounded-r2 overflow-hidden shadow-popup z-[100] border current-border-grey-400 border-current/20'
    ),
    'date-picker-root': replaceShortcut('inline-block layer-0 shadow-popup animate-easy-zoom-in'),
    'shadow-popup': replaceShortcut(
      'shadow-[0_0_10px_rgba(0,0,0,0.1),0_4px_20px_rgba(0,0,0,0.15)]'
    ),
  })
)
```

## 0.5.0

A minor release: the first three items below change how every app looks, with no code change on its side. Each says how to get the 0.4.x look back.

### Changed (visual)

- **Accent text reaches WCAG AA.** `text-current-hl` paints the scope's shade 700 on light and 300 in dark mode, the way the `c8-*` text colours pick a shade per mode. It painted 500 in both modes, which measured 3.4–4.1:1 against white with the default palette (4.1:1 for a strong brand colour such as `#471aec`), below the 4.5:1 that WCAG AA asks of text. Now, with the default palette, it measures at least 5.8:1 on `layer-0` and `layer-1` in both modes and at least 4.9:1 on any layer; with `#471aec`, 6.7:1 or more on `layer-0` and `layer-1` and 5.5:1 or more on any layer. The focused input's floating label (`i8-label`) uses it too. An accent set explicitly with `current-hl-*` (`current-hl-error-500`) is still painted as given, in both modes. Borders, rings, the input underline and icons (`border-current-hl`, `current-outline-hl`, `bg-current-hl`, `icon-current-hl`) keep 500: they need 3:1, not 4.5:1. To keep 500 on an element, write `text-scope-color-500` instead of `text-current-hl`. There is no switch that brings 500 back everywhere.
- **The ends of the layer ramp keep the palette's tint.** `palette.layerPalette.saturate` now defaults to `{ dark: 0, light: 0 }`. Its old default, `-0.2`, took all colour out of `dark-0`, `dark-4`, `light-0` and `light-4`, so dark-mode `layer-0` (with every `surface-0` panel, `popup-card` and `c8-chrome` on it) was neutral grey whatever the palette. A tinted palette now tints those too; to tint surfaces, tune `layerPalette` (`desaturate` sets how strong the tint is), not only `colors`. With the default palette the page scope (`neutral`, a light blue) tints them slightly: dark-mode `layer-0` goes from `#1f1f1f` to `#1c2022` and `layer-4` from `#333333` to `#2e3437`, light-mode `layer-4` from `#e4e4e4` to `#e2e5e7` (the steps next to the ends shift a little too; `light-0` stays white). A `grey` scope looks the same, within one level per colour channel. To restore the grey ends: `presetVunor({ palette: { layerPalette: { saturate: { dark: -0.2, light: -0.2 } } } })`.
- **The default border colour comes from the palette.** A `border` with no colour class is drawn in the palette's `grey-500` at `borderOpacity`, instead of a fixed `rgb(150 150 150)`. With the default palette that is `rgb(131 134 144)`: at the default 25% opacity the line is up to 5 levels (of 255) darker, on light and dark layers alike, and very slightly cool. A tinted `palette.colors.grey` tints every colourless border. To restore: `html:root { --un-default-border-color: rgb(150 150 150 / var(--un-border-opacity)) }` in your CSS (`html:root` outranks vunor's `:root` whatever order the stylesheets load in).

### Changed (visual, only with `layers.reverseDark` or `layers.reverseLight`)

- `surface-0` … `surface-4` and `c8-chrome` follow the layer orientation, as `layer-N` always did. `surface-N` has the background of `layer-N`, and `c8-chrome` (a `surface-0` button) steps to the `layer-1` background on hover, focus and selection and to `layer-2` on press. They named fixed steps (`scope-dark-0`, hover `scope-dark-1`), so with `reverseDark: true` a chrome button or a `popup-card` was darker than the `layer-0` dialog it sat in. Now, in that orientation, dark mode counts from `dark-4`: the button has the dialog's background and hovers one step darker. In a custom `palette.surfaces` entry, a background of `scope-light-N` (first slot) or `scope-dark-N` (fourth slot) follows the orientation the same way; text and border entries are used as written. Nothing changes in the default orientation.

### Added

- Every sized touch target is a runtime variable. `h-fingertip-s`, `min-h-fingertip-m`, `size-fingertip-xs` and the other sized utilities (`w-`, `lh-`, `rounded-`, …, sizes `xs` to `xl`) read `--v-fingertip-xs` … `--v-fingertip-xl`, which `:root` sets from the `fingertip` preset option; they compiled to the literal size (`height: 2.358em`). The defaults are the same sizes, so nothing changes on its own. An app can now raise every touch target in one rule, the way `--v-fingertip` already raised `h-fingertip`, for example to 44 px on a touch screen with one `@media (pointer: coarse) { html:root { … } }` rule: the README ("Touch targets on touch screens") and the skill (`references/theme.md`) have the recipe. Use `html:root`, not `:root`: vunor's own `:root` declares the same variables, and `html:root` outranks it whatever order the stylesheets load in. `fingertip-s` (and the other sizes) makes the variable the active size: `--v-fingertip: var(--v-fingertip-s)` with `--v-fingertip-half: calc(var(--v-fingertip-s) / 2)`.

- `current-<slot>-layer-light-N` and `current-<slot>-layer-dark-N` (for example `current-bg-layer-light-1`): one mode's background of `layer-N`, in the `layers.reverse*` orientation, as a single utility. Pair them with `dark:` (`'current-bg-layer-light-1 dark:current-bg-layer-dark-1'`); `c8-chrome` uses them for hover, selection and press, so it follows the orientation without nesting deeper than in 0.4.x.
- `--current-hl-text`, the colour `text-current-hl` paints, set by every `scope-*` (in both modes) and by `current-hl-*`; a new preflight rule, `.dark { --current-hl-text: var(--scope-color-300) }`, gives a dark subtree the dark shade of the scope it is in. A variable rather than a `dark:` rule, so `text-current-hl` stays one rule and works in dark mode under parent variants too (`group-hover:text-current-hl`, the focused input label).

### Changed

- The theme's `spacing` and `lineHeight` entries `fingertip-xs` … `fingertip-xl` are `var(--v-fingertip-<size>)` instead of the sizes. Code that reads them from the UnoCSS theme to compute with them gets the variable; read the `fingertip` preset option instead.

### Fixed

- Three classes in vunor's shortcuts matched no UnoCSS rule, so each build logged an `unmatched utility` warning and the shortcut lost that piece. They now do what they were written for:
  - `toast-root`: a toast released before the swipe distance slides back over 200 ms instead of jumping back (`[transition:transform_200ms_ease-out]` under `data-[swipe=cancel]`).
  - `btn-label`: in a button with a bounded width (`w-full` in a narrow column, `max-w-*`), a label longer than the button is cut with an ellipsis; before, it ran out of the button. A label that fits is unchanged. To let labels overflow again, append `min-w-auto`: `vunorShortcuts(defineShortcuts({ 'btn-label': 'min-w-auto' }))`.
  - `i8`: the class `content-box` is removed. It never compiled to anything, so inputs keep their height (`box-sizing: border-box`, border inside the fingertip height).
- A `fingertip` size that is not a plain length (`fingertip: { m: 'max(3em, 44px)' }`) no longer gives `--v-fingertip-half: NaN`: it is halved with `calc(… / 2)`, in `:root` and in `fingertip-*`. Plain lengths are still halved to a plain length (`3em` → `1.5em`).
- `border-layer-N` and `outline-layer-N` compile. The skill documents `bg-layer-2 text-layer-1 border-layer-3`, but the per-target layer utilities had no `border` or `outline`, so those classes produced no CSS. They now set the border / outline colour of layer step N in light and dark mode, and follow `layers.reverseLight` / `reverseDark` like `bg-layer-N`.

## 0.4.6

### Fixed

- The important variant of a shortcut (`!card`, `card!`) no longer writes `!important !important` on a declaration the shortcut already marks important (`card` makes its dense spacing important). That CSS is invalid: browsers drop the declaration and lightningcss, the CSS minifier of Vite 8, fails the production build. The token `!card` anywhere in a scanned file was enough, `v-if="!card"` included. Every declaration now carries `!important` once, in vunor's shortcuts and in yours; without the `!` nothing changes.

## 0.4.5

### Added

- `presetVunor({ borderOpacity })`, default `0.25`: the opacity of the default border colour (`--un-border-opacity` on `:root`), which a `border` with no colour class is drawn with; `ring-current-border` and `shadow-current-border` without `/N` read the same value. Before, it was fixed at `0.25` and an app changed it by overriding the variable in its own CSS.
- The README ("Clickable Styles (`c8`)") and the skill show how to bring back the `c8-filled` fills of 0.4.1 and earlier by appending three shortcut entries, no `replaceShortcut` needed. The 0.4.2 fills stay the default.

### Fixed

- A `scope-…` token that names no palette colour no longer fails the UnoCSS build with `Not supported color`. UnoCSS picks up such a string anywhere in a scanned file, comments included: a shade (`scope-primary-500`), `scope-white`, `scope-dark` or a Wind colour name (`scope-red`). It now compiles to nothing. `scope-<name>` is still a scope for the seven palette colours: `primary`, `secondary`, `grey`, `neutral`, `good`, `warn` and `error`.

## 0.4.4

### Added

- `replaceShortcut` from `vunor/theme`: replaces a built-in shortcut instead of merging into it. A shortcut of yours with the same name as a built-in one is merged with it (its classes are appended); mark your entry to drop vunor's definition and keep only your classes: `vunorShortcuts(defineShortcuts({ press: replaceShortcut({ 'active:': 'scale-95' }) }))`. It takes any form a normal entry takes (a string, an array or a shortcut object) and goes on the shortcut name, not on a variant key. In `mergeVunorShortcuts([a, b, c])` a marked entry drops the definitions of its name from the earlier lists, later lists merge on top of it as usual, and the mark survives the merge, so a map composed with `mergeVunorShortcuts` and passed to `vunorShortcuts()` still replaces the built-in shortcut.

### Fixed

- `vunorShortcuts()` no longer changes the exported `mergedVunorShortcuts` object (it turned its shortcut objects into strings in place), and an array entry (`'my-row': ['p-2', 'm-1']`) now becomes `p-2 m-1` (it became `0p-2 1m-1`).
- In a shortcut object, an array item holding several classes gets the variant prefix on each class: `{ 'hover:': ['p-2 m-1'] }` becomes `hover:p-2 hover:m-1` (it became `hover:p-2 m-1`).
- The `press` notes for 0.4.2 advised `transition-[scale]` to ease the press, but that class generates no CSS. Use `[transition-property:scale] duration-150`.

## 0.4.3

### Changed

- The npm package now ships this `CHANGELOG.md`, so the notes for a release are in `node_modules/vunor/` next to the code. No code changes.

## 0.4.2

### Added

- `press` shortcut: press feedback for any clickable. An enabled element shrinks to `scale: var(--press-scale, 0.97)` while it is `:active`, on touch and mouse. It ignores `data-active`, which Reka UI and vunor use for "current" (selected tab, pressed toggle, open popover trigger). It uses the `scale` property, so it stacks with translate/rotate utilities, sets no transition (add `[transition-property:scale] duration-150` to ease it) and clears the iOS tap highlight. An app that passes its own `press` shortcut to `vunorShortcuts()` gets vunor's rule merged into it; mark the app's one with `replaceShortcut` (0.4.4) or rename it.
- `whenHover`, `whenHoverIdle` and `whenCanHover` from `vunor/theme`: variant-prefix keys for your own shortcuts that apply hover only on devices whose primary input can hover. Use `whenHoverIdle` when the shortcut also paints `active:`.
- `whenEnabled` and `whenDisabled` from `vunor/theme`: the variant-prefix keys for vunor's shared disabled definition, needed to override c8 states (see below).

### Changed

- Hover paint is applied only on devices whose primary input can hover (`@media (hover: hover)`): the `c8-*` families, `i8-bare`, `i8-icon-clickable`, `calendar-cell`, `slider-thumb`, `combobox-c8-icon` and `dialog-close`. A tap on a touch screen no longer leaves a hover wash stuck on. Press (`:active`), `:focus-visible` and `[data-highlighted]` are not gated. While the mouse presses, the press paint still wins. Other differences on a device that can hover:
  - **Overrides of a c8 hover must move.** An override written as `'c8-x': { [whenEnabled]: { 'hover:': '…' } }` now compiles to a separate, less specific rule and loses. Write `'c8-x': { [whenEnabled]: { [whenHoverIdle]: '…' } }`; it merges into vunor's rule and wins.
  - In dark mode, pressing a `calendar-cell` shows the 15% press tint; it used to keep the solid 700 hover fill.
- `c8-filled` now rests on `scope-color-600` and goes to 700 on hover and 800 on press, in light and dark mode. On 500 its white text measured 3.4–4.1:1 against the default palette, below WCAG AA, and the lighter dark-mode hover and press fills (400, 300) measured 2.1–3.0:1. White text now reaches at least 4.5:1 on every fill for every default palette colour (lowest: `good-600`, 4.62:1). Filled buttons are one shade darker, and in dark mode hover and press darken instead of lightening. In dark mode the button also gets a 1px inset rim in `scope-color-500` (a `ring-inset` box-shadow that composes with `shadow-*`): 600–800 sit at 1.7–3.6:1 against the dark layers, the rim at 3.05:1 or more against every one. The selected `VuCalendar` day (which uses `c8-filled`) changes the same way. With a tuned palette, check your 600 shades: `mainPalette.preserveInputColor: true` with `good: '#22c55e'` gives `good-600` only 4.18:1.
- Not changed: the checkbox and radio fills, the slider thumb and range and the tab indicator stay on `scope-color-500`. They carry no text; their marks (the white check and radio dot) and fills reach the 3:1 non-text contrast at 500 (3.4:1 or more against white, 3.05:1 or more against the dark layers).

## 0.4.1

### Added

- `presetVunor({ baseStyles })`, default `true`. Set it to `false` when the app styles its own page: the page-level element rules go (the body, figcaption and h1–h6 typography, including a level's `font` and `css` from `typography`, and the scrollbar styling). The theme variables on `:root` and the body `--font-*` variables stay, as do all shortcuts and classes.

### Fixed

- `VuSelect`'s `v-model` type now follows `multiple`: an array with `multiple`, a single value without it. Before, the type did not follow `multiple`.

## 0.4.0

### Breaking

- `vue` (`^3.5.0`), `unocss` (`^66.2.1`) and `reka-ui` (`^2.8.0`) are now **peer dependencies** (they were dependencies). The app provides them, so it has a single copy of each. npm and pnpm install missing peers automatically; list them in your app to pin versions: `pnpm add vunor vue unocss reka-ui`. The floors are measured: the dist checks pass with reka-ui 2.8.0 (older 2.x releases do not render popups with Vue 3.4), reka-ui 2.8 needs `@vueuse/core` 14, which needs Vue 3.5, and the theme generates identical CSS from unocss 66.2.1 on (66.2.0 and older miss arbitrary custom-property utilities).
- `@unocss/preset-mini` is no longer a dependency: types come from `unocss/preset-mini` (no second `@unocss` copy).
- `@nuxt/kit` and `@nuxt/schema` are optional peer dependencies, used only by `vunor/nuxt`.

### Intended changes of default behaviour

The dist test compares what each component passes to its Reka/vunor parts by default with
0.3.2; these are the only differences:

- `VuCheckbox` is no longer `required` by default (it always set `required` on the checkbox, which would block form submission now that `name` is forwarded). Pass `required` to require it.
- `VuButton` renders `aria-pressed` only when `pressed` is passed, and `aria-selected` only when `selected` is passed **and** the button has a role that allows it (`option`, `tab`, `gridcell`, `row`, `columnheader`, `rowheader`, `treeitem`, e.g. inside a listbox). Before, every button rendered `aria-pressed="false" aria-selected="false"`. `selected` now also sets `data-selected`, which `c8-*` styles like `aria-selected`.
- `VuButton` with `to`: the active router link gets `data-selected="true"` and, when exactly active, `aria-current="page"`, instead of the invalid `aria-selected` on a link. The `c8-flat` look is the same.
- `id`: on `VuCheckbox` it goes to the checkbox control (for `<label for>`), not the wrapper div. On `VuPopover` (and a `multiple` + `groupItem` `VuCombobox`) the trigger keeps Reka's id, which links it to the popup; an `id` you pass is not applied there.
- Button-only props (`active`, `pressed`, `selected`, `asLink`, `to`) no longer appear as DOM attributes.
- Wrappers no longer pass `false` for boolean props you did not set, so Reka's own defaults apply (for example the hidden date input of `VuDatePicker` is no longer `required="false"`).
- `VuPopover` no longer passes its own props to the popup as attributes (`as-link`, `model-value`, … appeared on the popup element).
- Removed invalid `as-child` attributes from `VuCombobox`'s popup portal and `VuPopover`'s root (they did nothing and warned in development).
- `VuButton` no longer renders an empty `style=""` attribute.
- `default-open` works on `VuPopover`, `VuSelect`, `VuSelectBase`, `VuCombobox`, `VuDatePicker` and `VuDatePickerBase`: when you do not bind `open` (`v-model:open`), the `open` model is now `undefined` (Reka's "uncontrolled") instead of `false`, which kept the popup closed and ignored `default-open`. Likewise `VuCheckbox` `default-value` works: its model is `undefined` until you bind it.
- What a component exposes about that state now always matches the Reka root, also when it is uncontrolled: slot props (`VuPopover` `isOpen`, `VuSelectBase` `open` / `value` / `displayItem`), the open-state styling (`data-active` / `data-group-active` on the Select, Combobox and date picker shells, the Popover trigger), `openPopup()` (one call toggles once), the Checkbox mark, the Slider value label and the Select / Combobox shown label with `default-value`. `VuDialog` uses the same rule: `default-open` opens it without emitting `update:open`.
- Like Reka, components read `default-open` / `default-value` once, when they mount: changing it later has no effect, and what the component exposes stays in step with the Reka root. When you clear a bound model (`v-model` back to `undefined`), the exposed state falls back exactly like the root (for example `VuSlider`'s label shows Reka's default `0`, not nothing), and the component does not emit.
- Behaviour change: with `multiple`, `VuCombobox`'s `open` (`v-model:open`, `default-open`) is the popover the user opens with the field. In 0.3.2 it described the option list inside the popover, which is always open: mounting emitted `update:open(true)` with the popover closed, the first open emitted nothing, and a bound `:open` did not open the popover. Now mounting emits nothing, each open and close emits one `update:open`, a bound `:open` / `default-open` opens the popover, and the field's open-state styling (`data-expanded`, `data-active`) follows the popover.
- Clearing a `multiple` `VuCombobox` (its clear icon) now emits `[]` (0.3.2 emitted `undefined`), so the selection is empty rather than handed back to the uncontrolled default.
- One click toggles a popup once. A click on a field's append icon (the chevron) also reached the field around it, and both toggled: the `VuCombobox` chevron (single and `groupItem`) could not open its popup, and in `multiple` mode a second chevron click did not close it. Every wrapper now routes a gesture to exactly one toggle (`VuCombobox`, `VuSelect`, `VuSelectBase`, `VuDatePicker`, `VuDatePickerBase`, `VuPopover`); the Reka triggers they render are marked `data-vu-trigger` and toggle by themselves.
- The `VuDatePicker` / `VuDatePickerBase` calendar icon is keyboard-operable: it is a `role="button"` with an `aria-label`, and Enter / Space open and close the calendar (it reacted to clicks only).
- A popup whose `v-model:open` went back to `undefined` after being set no longer passes `undefined` to Reka (`Invalid prop "present"` warning in development): once set, the open state handed to Reka stays a boolean.
- `VuCombobox`: the field shows its open state (`data-group-active`, like `VuSelect`), and `popupPosition` / `sticky` apply.
- `VuCombobox` with `groupItem`: moving the pointer off the input clears the keyboard highlight, and the reading direction applies, as in non-`groupItem` mode. Reka's listbox wiring (`dir`, pointer-leave and focus-out handlers) now reaches the input, and the wrapper classes `relative w-full h-full` are no longer passed down (in 0.3.2 both were merged into a hidden template node and never reached the DOM).
- `VuMenu` highlights its first item when it opens (Reka's default). In 0.3.2 the item buttons rendered a Fragment root, so Reka could not register the items.
- `VuDatePicker` / `VuDatePickerBase` render their input shell (see Fixes), so the date field, its trigger and the popup's `aria-labelledby` now exist by default.

Defaults kept on purpose: `VuCombobox` keeps the typed text on blur (`resetSearchTermOnBlur` defaults to `false`; Reka's default is `true`), and `VuPopover` keeps collision handling off (`avoidCollisions`, `sideFlip`, `alignFlip`, `hideShiftedArrow` default to `false`; pass them to opt in).

### Fixes

- Components are compiled in production mode. Before, template comments next to a root element turned it into a Fragment, and production apps silently lost `class`, `@click` and `aria-*` on `VuButton`, `VuButtonBase`, `VuCheckbox` and `VuMenuItem`.
- Every component forwards fallthrough attributes (`class`, `style`, `id`, `data-*`, `aria-*`, listeners) to its rendered root, including components whose Reka root renders no element (`VuDialog`, `VuPopover`, `VuSelect`, `VuSelectBase`, `VuDatePickerBase`, `VuAppToasts`, `VuCombobox`).
- Props and events of the wrapped Reka component pass through, for example `VuSelect`/`VuSelectBase` `name`, `multiple`, `by`, `dir`, `autocomplete`, `v-model:open`; `VuPopover` `v-model:open`, `modal`, `default-open` and the content events; `VuCombobox` `name`, `by`, `open-on-focus`, `@highlight` and more; `@update:placeholder` on `VuCalendar` and `VuDatePicker`. `name` now submits the value with the enclosing form.
- `vunor/nuxt` no longer throws `ReferenceError: __vue_files__ is not defined` on import.
- `VuDatePickerBase` renders `VuInputBase` (it rendered an unknown `<vuinputbase>` element).
- `VuCombobox` no longer imports `@vueuse/core` (it was not a dependency), and no longer warns about a readonly computed on every mount.
- A disabled or loading `VuButton` rendered as a link (`to`, `as-link`) no longer navigates or fires `@click`: it drops `href` (so middle-click and "open in new tab" have nothing to follow) and stays a focusable link (`role="link"`, `aria-disabled="true"`, `tabindex="0"`). `VuButtonBase` no longer renders the invalid `disabled` attribute on `<a>`.
- `VuButton`: `to` uses the app's `RouterLink` (no `vue-router` import; its type is structural) and navigates client-side; without a router, a string `to` renders `<a href>` and warns in dev.
- `@click` on `VuSelect` and `VuCombobox` fires in `groupItem` mode too.
- `VuSelect` / `VuSelectBase` types: the model is `string`, or `string[]` with `multiple`.
- `VuSlider` no longer calls `@update:model-value` twice per change.
- `VuAppToasts` forwards `hotkey` to the toast viewport.
- The published `dist/` is rebuilt from scratch, so no stale chunks are shipped.
- `VuCheckbox` forwards `name`, `value`, `true-value`, `false-value` and `default-value` to the checkbox control.
- `VuRadioGroup` forwards `name`, `required`, `orientation`, `dir` and `loop`.
- `VuDialog` supports `default-open` and `disable-outside-pointer-events`, and no longer points `aria-describedby` at a missing description.
- `VuOverflowContainer` no longer hangs when it has no width (hidden or not laid out).
- `VuInputBase` used outside `VuInput` no longer warns about a missing injection.
- `VuCheckbox` shows its checkmark from Reka's own state: with custom `true-value` / `false-value`, and inside a Reka `CheckboxGroupRoot` (the group's model decides), the mark now matches the checkbox.
- `VuCombobox` with `open-on-click` / `open-on-focus`: a click on the input opens the popup once (one `update:open`) instead of opening and immediately closing it; the chevron still toggles.
- A disabled or loading `VuButton` link also ignores `@click.once`, `@click.capture` and `@click.passive` listeners.
- `VuSelectBase` with `multiple`: its slot `value` is `[]` when nothing is selected, as in Reka (it was `undefined`).
- `VuDialog` footer buttons no longer warn in development (`Component emitted event "footer-click-ok" but it is neither declared …`) and no longer put the `@footer-click-<label>` listeners on the dialog card element. The event names are unchanged: `footer-click` (with the label) and `footer-click-<label>` (lower-cased, spaces removed). `.once`, kebab-case and `v-on` object listeners work for `footer-click-<label>` as for any Vue event.

### Known trade-off

- Because components are compiled in production mode, their props carry no runtime type information (only what boolean casting needs). Apps no longer get Vue's "Invalid prop type" warnings for vunor components in development; TypeScript types are unchanged.
