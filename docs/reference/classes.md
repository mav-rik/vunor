---
description: The classes that the Vunor preset adds to UnoCSS, for colours, backgrounds, text, gaps, control heights, cards and icons.
---

# Classes

These classes come from `presetVunor()`. All utilities of UnoCSS work next to them. The ready styles from `vunorShortcuts()` are listed in [Shortcuts](/reference/shortcuts).

## Colour

`<role>` is `primary`, `secondary`, `good`, `warn`, `error`, `neutral` or `grey`. `<shade>` is 50, 100, 200 and so on up to 900.

| Class                                                 | What it does                                                                                     |
| ----------------------------------------------------- | ------------------------------------------------------------------------------------------------ |
| `scope-<role>`                                        | Sets the colour for everything inside                                                            |
| `layer-0` to `layer-4`                                | Background, text, icon and border colours of a layer                                             |
| `surface-0` to `surface-4`                            | The same as the layers                                                                           |
| `surface-<shade>`, `surface`                          | A coloured block. `surface` alone is `surface-100`                                               |
| `bg-scope-color-<shade>`                              | A shade of the scope. Also `text-`, `border-`, `outline-`, `fill-`, `stroke-`, `icon-`, `caret-` |
| `bg-scope-light-0` to `-4`, `bg-scope-dark-0` to `-4` | The background of a layer in one mode                                                            |
| `bg-<role>-<shade>`                                   | A fixed colour, whatever the scope. All colour utilities of UnoCSS take these names              |

A number after a slash is the opacity: `bg-scope-color-500/20`.

## Current colours

Layers, surfaces and ready styles don't paint directly. They set "current" colours, and these classes read them.

| Class                                                            | What it does                                                                |
| ---------------------------------------------------------------- | --------------------------------------------------------------------------- |
| `bg-current`, `text-current`, `border-current`, `icon-current`   | The colour that the surrounding style has set                               |
| `text-current-hl`                                                | Accent text: shade 700, in dark mode 300                                    |
| `bg-current-hl`, `border-current-hl`, `outline-current-hl`       | Accent: shade 500                                                           |
| `text-current-muted`                                             | Less important text of the layer                                            |
| `bg-current-hover`, `border-current-hover`, `text-current-hover` | One step stronger, for hover                                                |
| `current-bg-<colour>`, `current-text-<colour>`, …                | Sets a current colour: `current-bg-scope-color-700`, `current-hl-error-500` |

The targets of `current-*` are `bg`, `text`, `icon`, `border`, `outline`, `caret` and `hl`.

## Text

| Class                                                                          | What it does                                                  |
| ------------------------------------------------------------------------------ | ------------------------------------------------------------- |
| `text-h1` to `text-h6`, `text-body` and [others](/guide/typography#the-styles) | A text style                                                  |
| `font-$bold`                                                                   | The bold weight of the style                                  |
| `text-mt-<gap>`, `text-mb-<gap>`, `text-my-<gap>`                              | Margin [measured from the letters](/guide/typography#margins) |

## Sizes

| Name                                                            | Where it works                                                                                        |
| --------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| `$xxs`, `$xs`, `$s`, `$m`, `$l`, `$xl`, `$xxl`                  | [Gap sizes](/guide/spacing), for all utilities that take a size: `p-$m`, `w-$xxl`                     |
| `fingertip`, `fingertip-half`, `fingertip-xs` to `fingertip-xl` | [Control heights](/guide/spacing#control-height), in the same way: `h-fingertip`, `px-fingertip-half` |
| `$card-spacing`, `$card-spacing-dense`                          | Padding of the card around it                                                                         |
| `$font-size`, `$font-corrected`                                 | Font size and letter height of the text style                                                         |

| Class                                        | What it does                                  |
| -------------------------------------------- | --------------------------------------------- |
| `fingertip-s` and the others                 | Sets the control height for everything inside |
| `rounded-base`, `rounded-r0` to `rounded-r4` | [Rounding](/guide/spacing#rounding)           |

## Cards and icons

| Class                     | What it does                                                                        |
| ------------------------- | ----------------------------------------------------------------------------------- |
| `card-<style>`            | Padding for a heading of this [text style](/guide/typography#the-styles): `card-h3` |
| `card-dense`              | The smaller padding                                                                 |
| `text-card-header`        | The heading of the card                                                             |
| `icon-size-<size>`        | Size for icons inside: `icon-size-[2em]`                                            |
| `icon-size`, `icon-color` | Makes your own element an icon with this size and colour                            |
| `icon-opacity-<0 to 100>` | Opacity of icons                                                                    |

## CSS variables

You may set these in your CSS. Others are internal.

| Variable                                 | What it is                                                         |
| ---------------------------------------- | ------------------------------------------------------------------ |
| `--v-fingertip`, `--v-fingertip-half`    | [Height of controls](/guide/spacing#touch-screens), and half of it |
| `--v-fingertip-xs` to `--v-fingertip-xl` | The named heights                                                  |
| `--un-default-border-color`              | Colour of a `border` without a colour class                        |
| `--icon-size`                            | Size of icons                                                      |
| `--press-scale`                          | How far `press` shrinks an element, `0.97` by default              |
