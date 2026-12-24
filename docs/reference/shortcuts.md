---
description: The names of all ready styles in Vunor, what they are for, and the functions that change them.
---

<script setup>
import { data as groups } from './shortcuts.data'
</script>

# Shortcuts

The ready styles of `vunorShortcuts()`. Use them as classes, [write your own](/guide/shortcuts) with them, and [add to them or replace them](/guide/custom-styles) by name.

## Buttons and clickable things

| Name                                                           | What it is                                                                                         |
| -------------------------------------------------------------- | -------------------------------------------------------------------------------------------------- |
| `btn`                                                          | Shape of a button                                                                                  |
| `btn-round`, `btn-square`                                      | Round ends; as wide as high                                                                        |
| `btn-label`, `btn-icon`, `btn-icon-left`, `btn-icon-right`     | Parts of a button                                                                                  |
| `c8-filled`, `c8-outlined`, `c8-light`, `c8-flat`, `c8-chrome` | [The five looks](/guide/buttons)                                                                   |
| `c8-…-hover`, `c8-…-active`                                    | Colours of a look for hover and press                                                              |
| `c8-flat-selected`, `c8-chrome-selected`                       | Colours of a chosen entry. They also apply with `aria-selected`, `aria-pressed` or `data-selected` |
| `press`                                                        | Shrinks a little while pressed                                                                     |
| `disabled-soft`                                                | Fades a disabled element                                                                           |

## Fields

| Name                                            | What it is                      |
| ----------------------------------------------- | ------------------------------- |
| `i8-bare`                                       | A plain `<input>`               |
| `i8`, with `i8-flat`, `i8-filled` or `i8-round` | The field of the Vue components |
| `segmented`                                     | Joins neighbouring fields       |

The other `i8-*` names are parts of `<VuInput>`: label, hint, counter, icons.

## Menus, popups, cards

| Name                     | What it is                                                 |
| ------------------------ | ---------------------------------------------------------- |
| `popup-card`             | Ground of a popup                                          |
| `shadow-popup`           | Its shadow                                                 |
| `menu-root`, `menu-item` | A menu and its entries                                     |
| `card`                   | `<VuCard>`. On your own element use `card-h3` and the like |

## All names

By component. To change `<VuDialog>`, for example, add classes to `dialog-card`.

<table tabindex="0">
<thead><tr><th>For</th><th>Names</th></tr></thead>
<tbody>
<tr v-for="[title, names] in groups" :key="title"><td>{{ title }}</td><td><template v-for="(name, i) in names" :key="name">{{ i ? ', ' : '' }}<code>{{ name }}</code></template></td></tr>
</tbody>
</table>

## Functions

From `vunor/theme`:

| Function                      | What it does                                                                                  |
| ----------------------------- | --------------------------------------------------------------------------------------------- |
| `vunorShortcuts(custom?)`     | All ready styles, with yours added. Goes into `shortcuts` of `uno.config.ts`                  |
| `defineShortcuts(styles)`     | Checks the types of your styles and returns them                                              |
| `mergeVunorShortcuts([a, b])` | [Merges](/guide/custom-styles#how-it-merges) several sets of styles. The later one comes last |
| `replaceShortcut(value)`      | Marks a value that replaces instead of adding                                                 |
| `toUnoShortcut(style)`        | One style as the text that UnoCSS gets                                                        |

Keys for states, also from `vunor/theme`:

| Key                           | When it applies                                       |
| ----------------------------- | ----------------------------------------------------- |
| `whenHover`                   | Hover, on devices that have it                        |
| `whenHoverIdle`               | The same, but not while pressed                       |
| `whenCanHover`                | On devices with hover: a prefix for your own selector |
| `whenEnabled`, `whenDisabled` | Not disabled; disabled                                |
