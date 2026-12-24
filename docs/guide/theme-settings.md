---
description: What the options of presetVunor() change, from colours to rounding, and how to try them before you decide.
---

# Theme Settings

All settings are options of `presetVunor()`. Each one has a default, so you write only what you change:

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

Try colours, spacing, rounding and control height on the [home page](/#try), and copy the options from there.

## Which option for what

| I want to change                  | Option                                        | More                                               |
| --------------------------------- | --------------------------------------------- | -------------------------------------------------- |
| A colour                          | `palette.colors`                              | [Colours](/guide/colors#change-the-colours)        |
| The tint and depth of backgrounds | `palette.layerPalette`, `palette.layersDepth` | [Layers](/guide/layers#options)                    |
| The dark mode ground              | `palette.darkest`                             | [Dark Mode](/guide/dark-mode#tune-the-dark-ground) |
| All gaps                          | `spacingFactor`                               | [Spacing](/guide/spacing)                          |
| The height of controls            | `fingertip`                                   | [Spacing](/guide/spacing#control-height)           |
| All rounding                      | `baseRadius`                                  | [Spacing](/guide/spacing#rounding)                 |
| Card padding                      | `cardSpacingFactor`                           | [Cards](/guide/cards#change-all-cards)             |
| Text sizes and weights            | `typography`                                  | [Typography](/guide/typography#change-a-style)     |
| The strength of thin lines        | `borderOpacity`                               | [Options](/reference/options)                      |
| One kind of button or field       | not an option: a named style                  | [Custom Styles](/guide/custom-styles)              |

## Text size and font

They are not options. Everything is in `em`, so set them once in your CSS:

```css
body {
  font-family: Inter, sans-serif;
  font-size: 15px;
}
```

## Leave the page's own styles alone

By default Vunor styles `body`, `h1` to `h6`, `figcaption` and the scrollbars. If your app does that itself:

```ts
presetVunor({ baseStyles: false })
```

All classes keep working.

## Try a palette in the running app

With Vue, put `<VuDevTools />` into your app during development. It opens a panel with sliders for the palette. It works with the dev server of Vite only, and it does not write your config: copy the values you like.

## Pitfalls

- After a change in `uno.config.ts` the dev server reloads the styles by itself. If a colour does not change, look for a class with a fixed colour, such as `bg-primary-500`.
- Setting `--scope-*` variables in your CSS is not supported. Ready styles hold the computed colours, so such a change reaches only a part of the page.

## Next steps

- [All options](/reference/options)
- [Custom Styles](/guide/custom-styles)
