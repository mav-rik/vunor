---
description: You write classes that say what a part of the page means, and the theme chooses the colours and sizes, for light and dark mode.
---

<script setup>
import BothModes from '../demos/idea/BothModes.vue'
import Brightness from '../demos/idea/Brightness.vue'
import Themes from '../demos/idea/Themes.vue'
</script>

# The Main Idea

You write what a part of the page means, for example "this is an error". The theme decides how that looks, in light mode and in dark mode. So you choose colours and sizes once, in the settings, and not again on every element.

## Before and after

Here is a card with an error message and a button. First with classes that name each colour. Every colour needs a twin for dark mode, and the button needs one for each state:

@example idea/Utilities

Now with the classes of Vunor:

@example idea/Meaning

It says the same with fewer words, because each class stands for a decision that the theme makes:

| Class             | What it means                            | What the theme decides                                    |
| ----------------- | ---------------------------------------- | --------------------------------------------------------- |
| `layer-0`         | The ground of the page                   | White in light mode, almost black in dark mode            |
| `scope-error`     | "This is about an error"                 | Which red, in all its shades                              |
| `surface-100`     | A quiet block in the colour of its scope | Pale with dark text, in dark mode the other way round     |
| `scope-primary`   | "This is the main thing here"            | The main colour of your app                               |
| `c8-filled`       | A strong look for something you click    | The shades for hover, press, focus and dark mode          |
| `text-current-hl` | Text in the accent colour of its scope   | A dark shade on a light ground, a light one on a dark one |

<BothModes />

## Meaning is passed on

You don't repeat the meaning on every element. A **scope** (the colour) and a **layer** (the ground) reach everything inside:

@example theme/ScopeInherit

The word `error` stands there once. The text and both buttons follow it. Write `scope-good` instead, and the same block reports a success. A part that names no colour of its own fits everywhere.

## One change reaches everything

The classes hold no colour values, so a change in the settings changes all of them together:

<Themes />

```ts
presetVunor({
  palette: { colors: { primary: '#c2185b' } },
})
```

This works because of three things.

## 1. Meaning instead of values

There are seven roles for colours, such as `primary`, `good` and `error`, and five layers for the ground. Your pages use these names only. What `error` looks like is written in one place, the [theme](/guide/theme-settings).

## 2. Shades that look equally bright

Usually you can't swap one colour for another, even with the same number behind its name. A yellow looks much brighter than a blue, so white text is readable on one and lost on the other. Vunor makes its shades by how bright they look to the eye:

<Brightness />

In the upper row all five colours have the same lightness _number_, and the contrast of the text runs from 1.4 to 4.3. In the lower row they _look_ about equally bright. White text has a contrast of 4.6 : 1 or more on each of them, and 4.5 : 1 is the minimum that the accessibility standard WCAG AA asks for.

That is why any scope can take the place of another: the words on it stay readable. It has a price. A yellow that is dark enough for white text is an olive. [Theme](/guide/theme-settings#exact-colour) shows how to keep one bright colour exactly as it is.

## 3. Sizes from one ratio

Gaps, text sizes and rounding start from the same ratio, 1.618, which is known as the golden ratio. The gap `$l` is 1.618 times `$m`, and the heading `text-h4` is 1.618 times the text. All sizes are measured from the text around them, so one text size makes a whole block smaller or larger, and its proportions stay:

@example idea/Sizes

The names are the same everywhere: `gap-$m`, `p-$m`, `h-fingertip` (as high as a button), `rounded-base`. Each kind of size has its own setting, so you can make the gaps tighter without changing the text.

## When you need more than a class

A look that you use often gets a name of its own. That is a [shortcut](/guide/shortcuts), and all ready looks of Vunor, such as `c8-filled`, are shortcuts that you can change in part.

## Next steps

- [Quick Start](/guide/quick-start): try it in a page of your own.
- [Theme](/guide/theme-settings): what a theme is made of.
- [Colours](/guide/colors) and [Layers and Surfaces](/guide/layers): the classes one by one.
