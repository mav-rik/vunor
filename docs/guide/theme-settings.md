---
description: What a Vunor theme is made of, how ten shades come from one colour, what each setting changes, and where you write your theme.
---

<script setup>
import Ends from '../demos/theme/Ends.vue'
import Exact from '../demos/theme/Exact.vue'
import Flatness from '../demos/theme/Flatness.vue'
import OneColour from '../demos/theme/OneColour.vue'
</script>

# Theme

A theme is a small set of choices: colours, sizes and text styles. The classes on your pages take everything from it. Each choice has a default, so you write only what you change.

## Where you write it {#where}

As options of `presetVunor()` in `uno.config.ts`:

```ts
import { defineConfig } from 'unocss'
import { presetVunor, vunorShortcuts } from 'vunor/theme'

export default defineConfig({
  presets: [
    presetVunor({
      palette: { colors: { primary: '#5b4be0' } },
      spacingFactor: 1.4,
      baseRadius: '0.35em',
      fingertip: { m: '2.5em' },
    }),
  ],
  shortcuts: [vunorShortcuts()],
})
```

Or in a JSON file, which several apps can share. The [Theme Builder](/theme-builder) makes one for you while you look at the result:

```ts
import { defineConfig } from 'unocss'
import { presetVunor, vunorShortcuts } from 'vunor/theme'

import theme from './vunor.theme.json' with { type: 'json' }

export default defineConfig({
  presets: [presetVunor(theme)],
  shortcuts: [vunorShortcuts()],
})
```

Restart the dev server after a change in the JSON file: it does not watch it.

## What it is made of

| Part        | You choose                                           | Vunor makes                                                                         |
| ----------- | ---------------------------------------------------- | ----------------------------------------------------------------------------------- |
| **Colours** | One colour for each of seven roles                   | Ten shades and five layers for light and dark of each role                          |
| **Sizes**   | A ratio, a rounding, a control height                | [Seven gaps, five roundings, five heights](/guide/spacing)                          |
| **Text**    | Size, weight and line height of a style, if you like | [Fourteen text styles](/guide/typography), and the padding of [cards](/guide/cards) |

Colours pass through four steps:

<OneColour />

A `scope-*` class picks the role. A [layer or a surface](/guide/layers) then takes certain shades of it for ground, text, icons and borders. These are the _current_ colours, and classes such as `text-current-hl` or `bg-current-hover` read them. So a new colour in step 1 arrives everywhere in step 4.

## From one colour to ten shades {#shades}

Vunor takes the hue and the saturation from your colour. The brightness it sets itself: shade 50 has 0.97, shade 500 has 0.62, shade 900 has 0.34, and the others lie at even steps of 0.07 between them. 0 is black and 1 is white.

Brightness here means what the eye sees, not the lightness of an HSL colour. Vunor measures it with Oklab, a colour model made for this, and tries lighter and darker versions of your hue until one fits.

`flatness` says how strictly it does that. `1` is the default. With `0`, the steps are plain HSL lightness, and each hue keeps its natural brightness:

<Flatness />

With 1, the grey lines of blue and yellow are the same, so a class like `c8-filled` works in both. With 0, the yellow is more yellow, but white text on its shade 600 has a contrast of only 1.5 : 1.

```ts
presetVunor({
  palette: {
    colors: { secondary: { color: '#edd812', flatness: 0.5 } }, // one colour
    flatness: 0.8, // all others
  },
})
```

### Shape the ends

Two settings change how the lightest and darkest shades look, but not how bright they are:

<Ends />

- `saturate` adds saturation at an end or, below zero, takes it away. `-0.25` is 25 points less.
- `vivid` turns the hue at an end by up to 30° × the value: light shades towards yellow, cyan or magenta, dark ones towards red, green or blue.

Both take `{ dark, light }`, for one colour or in `palette.mainPalette` for all.

### Keep your exact colour {#exact-colour}

As only hue and saturation count, your colour itself may not be among the shades. `preserveInputColor` puts it in the place of the shade nearest in brightness and moves the others to fit:

<Exact />

```ts
secondary: { color: '#edd812', preserveInputColor: true }
```

`bg-secondary`, without a number, is then exactly this colour too. Without the setting it is shade 500. For `primary` it is on by default, so its shades lie a little off the steps above.

## What each setting reaches

| Setting                                                    | Changes                                                                                 |
| ---------------------------------------------------------- | --------------------------------------------------------------------------------------- |
| [`palette.colors`](/guide/colors#change-the-colours)       | All shades and layers of this role. `neutral` colours the page, `grey` the thin borders |
| `palette.mainPalette`                                      | The ten shades of all roles, not the layers                                             |
| [`palette.layerPalette`](/guide/layers#options)            | The layers, not the shades                                                              |
| `palette.layersDepth`                                      | The distance between the layers in both modes, and a little the shades 600 to 900       |
| [`palette.darkest`](/guide/dark-mode#tune-the-dark-ground) | The dark layers, and a little the shades 600 to 900                                     |
| `palette.lightest`                                         | The shades 50 to 400                                                                    |
| [`spacingFactor`](/guide/spacing)                          | All gaps except `$m`, which stays `1em`                                                 |
| [`baseRadius`](/guide/spacing#rounding)                    | All rounding except that of cards                                                       |
| [`fingertip`](/guide/spacing#control-height)               | The height of buttons and fields                                                        |
| [`typography`](/guide/typography#change-a-style)           | A text style. The size of a heading also changes the padding of its cards               |
| [`cardSpacingFactor`](/guide/cards#change-all-cards)       | The padding of cards                                                                    |

[Options](/reference/options) lists all of them with their defaults. To change one kind of button or field, not the theme, use a [shortcut](/guide/custom-styles).

## What is computed when

- **When UnoCSS runs** (dev server or build): all shades and sizes. They end up as fixed values in your CSS.
- **In the browser:** the scope, light or dark mode, and sizes in `em`, which follow the text around them. Only the [control heights](/guide/spacing#touch-screens) are CSS variables that you may change there.

So a new theme needs a new build, but no change on your pages.

## Font and text size

All sizes are in `em`, so the text size of `body` makes everything smaller or larger. Set it once in your CSS, together with the font:

```css
body {
  font-family: Inter, sans-serif;
  font-size: 15px;
}
```

The Theme Builder keeps the text size in the theme itself, as `typography.body.size`. `0.9375` gives the same 15 px. Use one of the two ways, not both.

By default Vunor also styles `body`, `h1` to `h6`, `figcaption` and the scrollbars. If your app does that itself, set `baseStyles: false`. All classes keep working.

## Try a palette in the running app

With Vue, put `<VuDevTools />` into your app during development. It opens a panel with sliders for the palette. It works with the dev server of Vite only, and it does not write your config: copy the values you like.

## Pitfalls

- If a colour does not change with the theme, look for a class with a fixed one, such as `bg-red-500` or `bg-[#c00]`.
- Don't set the `--scope-*` variables in your CSS. Styles that contain a scope hold its computed colours, so such a change reaches only a part of the page.
- TypeScript refuses `palette.surfaces` from a JSON file, because it can't see that each list has six entries. Write [your own surfaces](/guide/layers#your-own-surface) in `uno.config.ts`.

## Next steps

- [Colours](/guide/colors)
- [Spacing](/guide/spacing)
- [Shortcuts](/guide/shortcuts)
