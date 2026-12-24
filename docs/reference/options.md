---
description: Every option of presetVunor() with its default, from the palette and layers to text styles, control heights and animations.
---

# Options

All options of `presetVunor()`. None is required. The [Theme Builder](/theme-builder) shows them live and writes the file for you.

```ts
import { presetVunor } from 'vunor/theme'

presetVunor({ spacingFactor: 1.4 })
```

For a theme in a TypeScript file of its own, the type of all options is `TVunorPresetOptions`:

```ts
import type { TVunorPresetOptions } from 'vunor/theme'

export const theme: TVunorPresetOptions = {
  palette: { colors: { primary: '#5b4be0' } },
}
```

## Sizes

| Option                                  | Default                                     | What it does                                                                        |
| --------------------------------------- | ------------------------------------------- | ----------------------------------------------------------------------------------- |
| `spacingFactor`                         | `1.618`                                     | Ratio between two [gap sizes](/guide/spacing)                                       |
| `baseRadius`                            | `'0.618em'`                                 | [Rounding](/guide/spacing#rounding) of buttons and fields                           |
| `fingertip.xs`, `.s`, `.m`, `.l`, `.xl` | `1.854em`, `2.358em`, `3em`, `3.5em`, `4em` | [Control heights](/guide/spacing#control-height). `m` is the normal one             |
| `cardSpacingFactor.regular`, `.dense`   | `1`, `0.6`                                  | Padding of [cards](/guide/cards), as a multiple of the letter height of the heading |
| `borderOpacity`                         | `0.25`                                      | Strength of a `border` without a colour class, from 0 to 1                          |

## Text

| Option                           | Default                                    | What it does                                                                                                           |
| -------------------------------- | ------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------- |
| `typography.<style>`             | [the styles](/guide/typography#the-styles) | `size`, `weight`, `boldWeight`, `height`, `spacing`, `font`, `css`, `actualHeightFactor`, `actualHeightTopBottomRatio` |
| `actualFontHeightFactor`         | `1`                                        | Height of the letters as a part of the font size. Inter: `0.76`                                                        |
| `actualFontHeightTopBottomRatio` | `0.52`                                     | Where the letters sit in the line. `0.5` is the middle                                                                 |
| `baseStyles`                     | `true`                                     | Styles for `body`, `h1` to `h6`, `figcaption` and scrollbars                                                           |

## Palette {#palette}

| Option                  | Default                    | What it does                                                                           |
| ----------------------- | -------------------------- | -------------------------------------------------------------------------------------- |
| `palette.colors.<role>` | [the roles](/guide/colors) | A CSS colour, or an object: see below                                                  |
| `palette.lightest`      | `0.97`                     | Brightness of shade 50, from 0 to 1                                                    |
| `palette.darkest`       | `0.24`                     | Brightness of the darkest layer                                                        |
| `palette.layersDepth`   | `0.08`                     | Difference in brightness between `layer-0` and `layer-4`                               |
| `palette.flatness`      | `1`                        | How equal the brightness of a shade is in all colours. `0` leaves each colour as it is |
| `palette.surfaces`      | the built-in ones          | Your own [surfaces](/guide/layers#your-own-surface)                                    |

### One colour

| Key                               | What it does                                                                                                               |
| --------------------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| `color`                           | The CSS colour                                                                                                             |
| `preserveInputColor`              | Makes `bg-primary` exactly this colour and moves the shades near it to its brightness. Otherwise `bg-primary` is shade 500 |
| `saturate.dark`, `saturate.light` | More or less saturation at the dark and light end, for example `-0.2`                                                      |
| `vivid.dark`, `vivid.light`       | Turns the hue at the ends, so that they look livelier                                                                      |
| `flatness`                        | `palette.flatness` for this colour alone                                                                                   |

A string is short for an object with only `color`: `'#c2185b'` and `{ color: '#c2185b' }` give the same shades. Keys you leave out keep the defaults of their role: `primary` has `preserveInputColor: true` and both ends of `saturate` at `-0.2`.

### `palette.mainPalette`

Shapes the shades 50 to 900.

| Option                    | Default                        | What it does                |
| ------------------------- | ------------------------------ | --------------------------- |
| `luminance.dark`          | `darkest + layersDepth + 0.02` | Brightness of shade 900     |
| `luminance.light`         | `lightest`                     | Brightness of shade 50      |
| `luminance.middle`        | `0.62`                         | Brightness of shade 500     |
| `luminance.useMiddle`     | `true`                         | Keeps shade 500 at `middle` |
| `saturate.dark`, `.light` | `-0.25`, `-0.25`               | Saturation at the ends      |
| `vivid.dark`, `.light`    | `0.1`, `0.2`                   | Hue at the ends             |
| `preserveInputColor`      | `false`                        | For all colours             |
| `flatness`                | `palette.flatness`             | For these shades alone      |

### `palette.layerPalette`

Shapes the layers.

| Option                    | Default                 | What it does                                               |
| ------------------------- | ----------------------- | ---------------------------------------------------------- |
| `desaturate`              | `0.2`                   | The part of the colour that stays. `0` is grey             |
| `luminance.dark`          | `darkest`               | Brightness of `layer-0` in dark mode                       |
| `luminance.light`         | `darkest + layersDepth` | Brightness of `layer-4` in dark mode                       |
| `lightEnd`                | `1`                     | Brightness of `layer-0` in light mode, from `0.975` to `1` |
| `lightDepth`              | the depth of dark mode  | Depth of the light layers, up to `lightEnd - 0.895`        |
| `saturate.dark`, `.light` | `0`, `0`                | Saturation at the ends. `-0.2` makes them grey             |
| `vivid.dark`, `.light`    | `0`, `0`                | Hue at the ends                                            |
| `flatness`                | `palette.flatness`      | For the layers alone                                       |

`lightEnd` and `lightDepth` outside these limits stop with an error: accent text on `layer-4` would become too weak to read.

## Layers

| Option                | Default | What it does                           |
| --------------------- | ------- | -------------------------------------- |
| `layers.reverseLight` | `false` | `layer-0` is the deepest in light mode |
| `layers.reverseDark`  | `false` | `layer-0` is the lightest in dark mode |

## Animation

| Option                | What it does                                     |
| --------------------- | ------------------------------------------------ |
| `animation.durations` | Durations by name, such as `'dialog-in': '.15s'` |
| `animation.keyframes` | Keyframes by the same names                      |

They are used by the dialog, popups, messages and progress bar.

## Types

`vunor/theme` exports `TVunorPaletteOptions`, `TVunorPaletteColor`, `TVunorMainPaletteAdvanced`, `TVunorLayerPaletteAdvanced` and `TVunorSurfaceConfig`.
