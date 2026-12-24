# Theme configuration — Vunor

Every knob `presetVunor()` accepts: palette tuning (vividness, saturation, flatness, layersDepth, lightest/darkest, mainPalette, layerPalette, surfaces), `baseRadius`, `borderOpacity`, `fingertip`, `cardSpacingFactor`, `spacingFactor`, `actualFontHeightFactor`, `typography`, `layers`, `animation`, `baseStyles`.

For applying these knobs to your code (which classes consume which variables), see [colors.md](colors.md), [typography.md](typography.md), and [cards.md](cards.md).

## Top-level shape

```ts
import { presetVunor } from 'vunor/theme'

presetVunor({
  // ----- palette -----
  palette: {
    colors: { /* seeds */ },
    lightest, darkest, layersDepth, flatness,
    mainPalette: { /* 50–900 scale */ },
    layerPalette: { /* layers 0–4 */ },
    surfaces: { /* surface-* presets */ },
  },

  // ----- spacing & sizing -----
  spacingFactor,
  baseRadius,
  borderOpacity,
  fingertip: { xs, s, m, l, xl },
  cardSpacingFactor: { regular, dense },

  // ----- typography -----
  actualFontHeightFactor,
  actualFontHeightTopBottomRatio,
  typography: { /* per-level overrides */ },

  // ----- layers (per-mode reverse) -----
  layers: { reverseDark, reverseLight },

  // ----- animation -----
  animation: { durations, keyframes },

  // ----- page-level element styles -----
  baseStyles,
})
```

For a theme in a file of its own, `TVunorPresetOptions` is the type of the whole object. An imported JSON file fits it, too:

```ts
import type { TVunorPresetOptions } from 'vunor/theme'

export const theme: TVunorPresetOptions = { palette: { colors: { primary: '#5b4be0' } } }
```

## Palette

Vunor builds the entire color system from seven seed colors using `@prostojs/palitra` — an Oklab perceptual color generator. Oklab makes sure `primary-500` and `error-500` look equally bright regardless of hue, so the same shade number in different palettes is visually consistent.

For each seed color, palitra emits:

- **Main palette** — 10 perceptually-spaced shades: `50, 100, 200, …, 900`
- **Light layers** — 5 desaturated light variants: `light-0, light-1, …, light-4`
- **Dark layers** — 5 desaturated dark variants: `dark-0, dark-1, …, dark-4`

These end up as CSS variables consumed by the semantic class system in [colors.md](colors.md).

### `palette.colors` — seed colors

```ts
palette: {
  colors: {
    primary:   '#004eaf',     // blue
    secondary: '#edd812',     // yellow
    good:      '#7bc76a',     // green
    warn:      '#ef9421',     // orange
    error:     '#bf5a5f',     // red
    grey:      '#858892',     // neutral grey
    neutral:   '#5da0c5',     // alternative neutral (cool blue-grey)
  },
}
```

Each entry can be either:

- a CSS color string (`'#6B4EFF'`, `'rgb(...)`', `'hsl(...)'`, `'rebeccapurple'`)
- a `TVunorPaletteColor` object for fine-tuning:

```ts
primary: {
  color: '#6B4EFF',
  preserveInputColor: true,   // emit `primary` (no suffix) === input color
  saturate: { dark: -0.2, light: -0.2 },  // desaturate at palette ends
  vivid: { dark: 0.1, light: 0.2 },       // hue rotation at ends
  flatness: 0.7,              // override per-color flatness (see below)
}
```

Defaults emitted by Vunor:

```
primary:   { color: '#004eaf', preserveInputColor: true,
             saturate: { dark: -0.2, light: -0.2 } }
grey:      { color: '#858892', saturate: { dark: 0,    light: 0    } }
secondary: { color: '#edd812', vivid:    { dark: 0.4,  light: 0.4  } }
neutral:   { color: '#5da0c5', vivid:    { dark: 0.1,  light: 0.1  } }
good:      { color: '#7bc76a', vivid:    { dark: 0.2,  light: 0.5  } }
warn:      { color: '#ef9421', vivid:    { dark: 0.2,  light: 0.3  } }
error:     { color: '#bf5a5f' }
```

You only need to provide the colors you want to override; defaults fill in the rest.

### `palette.lightest` and `palette.darkest`

Bound the brightness of the palette extremes. Both are luminance values in `[0, 1]`.

| Option | Default | Effect |
|--------|---------|--------|
| `lightest` | `0.97` | Luminance of the main scale's top (`*-50`). Lower → less bright at the top. It does not move the light layers: `light-0` sits at [`layerPalette.lightEnd`](#off-white-page-layerpalettelightend) (white by default). |
| `darkest` | `0.24` | Luminance of the darkest layer (`dark-0`); the main scale's `*-900` sits at `darkest + layersDepth + 0.02`. Higher → less dark at the bottom. |

Use `lightest = 1` for a pure-white `*-50`, `darkest = 0.18` for inkier dark layers and a darker `*-900`.

### `palette.layersDepth`

How wide the depth steps are, measured in luminance.

```ts
layersDepth: 0.08   // default — subtle 8% step between consecutive layers
layersDepth: 0.12   // more contrast between layer-0 and layer-4
layersDepth: 0.04   // almost flat layers
```

Layers go from `darkest` to `darkest + layersDepth` in dark mode, and from `lightEnd - layersDepth` to `lightEnd` in light mode (`layerPalette.lightEnd`, default `1`). [`layerPalette.lightDepth`](#palettelayerpalette--fine-tune-layers-04) gives the light layers a depth of their own.

### `palette.flatness`

Controls how aggressively palitra normalizes shades for **perceptual uniformity** across hues.

| Value | Meaning |
|-------|---------|
| `1` (default) | Fully flat. Every shade hits its target perceptual luminance exactly. Yellow-500 and blue-500 read at identical brightness. |
| `0` | No normalization. Shades follow a raw HSL ramp; hues keep their natural perceptual weight (yellows look bright, blues look dark). |
| `0.5` | Halfway blend. |

Override per-palette via `mainPalette.flatness` / `layerPalette.flatness`, or per-color via `colors.<name>.flatness`. The fallback chain is **per-color → per-palette → top-level → default 1**.

### `palette.mainPalette` — fine-tune the 50–900 scale

```ts
mainPalette: {
  preserveInputColor: false,
  flatness: undefined,   // falls back to palette.flatness

  luminance: {
    dark:   undefined,   // default: palette.darkest + palette.layersDepth + 0.02
    light:  undefined,   // default: palette.lightest
    useMiddle: true,     // anchor mid-shade by `middle` instead of interpolating
    middle: 0.62,
  },

  saturate: { dark: -0.25, light: -0.25 },  // desaturate at ends
  vivid:    { dark: 0.1,   light: 0.2   },  // hue rotation at ends
}
```

- `luminance.dark` / `luminance.light` set the brightness window of the 10-step scale.
- `useMiddle: true` (the default) pins shade-500 to `middle` brightness, which prevents the middle of the scale from drifting when `dark`/`light` move.
- `saturate` and `vivid` shape how shades evolve from the middle outward. Negative `saturate.dark/light` desaturates the extremes (a common trick to keep the 50 and 900 shades from looking gaudy). `vivid` rotates the hue at the ends: the dark end turns toward the nearest of red / green / blue, the light end toward the nearest of yellow / cyan / magenta, by up to 30° × the factor.

### `palette.layerPalette` — fine-tune layers 0–4

```ts
layerPalette: {
  desaturate: 0.2,        // 0.2 → reduce saturation to 20% before generating layers
  flatness: undefined,
  luminance: {             // the dark-mode layers, dark-0 … dark-4
    dark:  undefined,     // default: palette.darkest
    light: undefined,     // default: palette.darkest + palette.layersDepth
  },
  lightEnd: 1,            // luminance of light-0 (the light-mode page), 0.975–1
  lightDepth: undefined,  // light-0 down to light-4; default: the dark range (luminance.light - luminance.dark)
  saturate: { dark: 0, light: 0 },   // added at the ends: dark-0, dark-4, light-0, light-4
  vivid:    { dark: 0, light: 0 },
}
```

Layers should look like *paper shaded with a hint of the seed color*, not full-strength brand colors. `desaturate` controls that. With `desaturate: 0.2`, the seed becomes 20% as saturated before palitra computes the layer ramp — perfect for subtle backgrounds.

The layer scale dark-0 → dark-4 (and light-4 → light-0 in light mode) spans a luminance range of `layersDepth` (exactly: `luminance.light - luminance.dark`). Each layer is one fifth of that range darker than the next. The dark ramp starts at `luminance.dark`; the light ramp ends at `lightEnd`.

**To change the depth of one mode only, set `lightDepth`**, the light ramp's own range. It takes `0` to `lightEnd - 0.895` (`0.105` with a white page); more makes `presetVunor()` throw, because accent text on `light-4` would drop below WCAG AA 4.5:1.

```ts
// deeper dark-mode layers, the light mode and the 50–900 shades as they were
palette: { layerPalette: { luminance: { light: 0.36 }, lightDepth: 0.08 } }
```

**To tint surfaces, tune `layerPalette`, not only `colors`.** Everything painted from the layer ramp (`layer-*`, `surface-0..4`, `c8-chrome`, `popup-card`) comes from the seed colour through `layerPalette` alone: a colour's own `saturate`, `vivid` and `flatness` shape its 50–900 scale, not its layers. A violet `neutral` (the page scope by default) gives violet-tinted layers; raise `desaturate` (e.g. `0.5`) for a stronger tint, lower it toward `0` for grey layers.

`saturate` is added at both ends of each layer ramp, on top of `desaturate`, and fades out toward the middle step. It defaults to `0`, so the ends keep the palette's tint like the middle steps (at the default `lightEnd: 1`, `light-0` is white either way).

A negative `saturate` turns the ends grey. `{ dark: -0.2, light: -0.2 }` takes all colour out of them, so dark-mode `layer-0` (and every `surface-0` panel and popup on it) is neutral grey whatever the palette:

```ts
palette: { layerPalette: { saturate: { dark: -0.2, light: -0.2 } } }
```

#### Off-white page: `layerPalette.lightEnd`

`lightEnd` is the luminance of `light-0`, the light-mode page; the light ramp runs down from it by the layer depth. `1` (default) is white. Below `1`, `light-0` is an off-white with the tint every layer gets from its seed (`desaturate`, `saturate.light`, `vivid.light`). For a warm "paper" page, give the page scope (`neutral`) a warm seed:

```ts
palette: {
  colors: { neutral: '#c8a060' },
  layerPalette: { desaturate: 0.7, lightEnd: 0.985 }, // light-0 #fbfaf7 … light-4 #e7decf
}
```

| # | Rule |
|---|------|
| 1 | `lightEnd` must be from `0.975` to `1`; anything else (including `NaN`) makes `presetVunor()` throw. Lower, accent text (each colour's 700, `text-current-hl`) on `light-4` drops below WCAG AA 4.5:1 with the default palette. |
| 2 | Only the light ramp moves: the dark layers and every 50–900 shade stay as they are. Dark-mode text and icons are painted from the light ramp (`light-0`, muted `light-2`), so they take the off-white too; they stay above 10:1 on every dark layer. |
| 3 | Near white the tint is faint: the page shows a seed's hue only with enough saturation left after `desaturate` (`0.7` for `#c8a060` above). `desaturate: 0` gives a neutral grey off-white. |
| 4 | The `neutral` seed is also the default page scope's 50–900 scale, so a warm `neutral` warms the accents of unscoped elements too. |
| 5 | `*-50` stays at `lightest` (`0.97`), so near `lightEnd: 0.975` a `surface-50` block barely differs from the page; lower `lightest` to keep it apart. |
| 6 | Rule 1's bound assumes the default `layersDepth` (`0.08`). A deeper ramp darkens `light-4` further: at `0.12` the 700s reach only about 4:1 on `light-4` even with a white page, so check accent text when you combine it with a low `lightEnd`, or keep the light ramp at `lightDepth: 0.08`. |

**Layer colours come from the palette config only.** Each scope's ramp (`--scope-light-0..4`, `--scope-dark-0..4`) is computed from its seed colour in `palette.colors`, shaped by `layersDepth`, `darkest` and `layerPalette` (`lightEnd` and `lightDepth` included). There is no option for an exact colour per layer.

Overriding the `--scope-*` variables in app CSS is not a supported way to theme layers. A shortcut that sets a scope (yours, such as `'my-panel': 'scope-neutral layer-1 p-4'`, or one of vunor's) compiles that scope's computed values onto its own rule (`.my-panel { --scope-dark-0: 28 32 34; … }`), so an override such as `html .scope-neutral { --scope-dark-0: 33 30 25 }` never reaches the elements inside it.

### `palette.surfaces` — declare colored-block presets

A surface is a **preset bundle** of `[bg, text, border, dark:bg, dark:text, dark:border]`. Each entry references either named scope variables (`scope-color-500`, `scope-light-2`, …) or any literal color from the theme. All six are required: with another number `presetVunor()` throws and names the surface.

```ts
palette: {
  surfaces: {
    // Override the default surface-100 to use less-saturated colors
    '100': [
      'scope-color-100', 'scope-color-800', 'scope-color-200',
      'scope-color-800', 'scope-color-200', 'scope-color-500',
    ],

    // Add a new surface-brand
    'brand': [
      'scope-color-700',  'white',         'scope-color-800',
      'scope-color-800',  'white',         'scope-color-700',
    ],
  },
}
```

After this, `<div class="scope-primary surface-brand">` paints with the bundle. See [colors.md](colors.md) for default surface presets shipped with the preset (0..4, 50, 100, 200, …, 900).

A background that names a layer step (`scope-light-N` in the first slot, `scope-dark-N` in the fourth) follows `layers.reverseLight` / `layers.reverseDark` like `layer-N` does ([Layers](#layers-per-mode-reverse)). Text and border entries are used as written.

## Spacing and sizing

### `spacingFactor`

Base of the spacing geometric sequence. Default `1.618` (the golden ratio).

```
$xxs = 1 / spacingFactor^3 em
$xs  = 1 / spacingFactor^2 em
$s   = 1 / spacingFactor   em
$m   = 1                   em
$l   = spacingFactor       em
$xl  = spacingFactor^2     em
$xxl = spacingFactor^3     em
```

Setting `spacingFactor: 1.5` produces a flatter scale; setting it to `1.732` (√3) produces a more dramatic one.

### `baseRadius`

Default border radius value. Used by `rounded-base` and indirectly by `rounded-{spacing-token}` (since `borderRadius` is derived from `spacing`). Default `0.618em` (1 / golden ratio).

```ts
presetVunor({ baseRadius: '0.5em' })   // slightly less rounded
presetVunor({ baseRadius: '0' })       // square corners everywhere
```

Used by `rounded-base` (the default for `c8-*`, `i8-filled`, cards).

#### Single-knob radius — what bypasses it

`baseRadius` is the design system's radius knob: change it once, every component reskins. This only works if **every rounded corner routes through `rounded-base`** (or a spacing-scaled token like `rounded-$s`, `rounded-$card-spacing`). Anything that hardcodes a literal value **bypasses the knob entirely**:

```html
<!-- ✗ frozen at 7px, ignores baseRadius -->
<div class="rounded-[7px]">…</div>
<div class="rounded-[var(--my-app-radius)]">…</div>  <!-- if --my-app-radius is a literal -->
<style>.card { border-radius: 10px; }</style>
```

```html
<!-- ✓ tracks baseRadius -->
<div class="rounded-base">…</div>
<div class="rounded-$s">…</div>              <!-- scales with spacing -->
<div class="rounded-$card-spacing">…</div>   <!-- scales with card density -->
```

The same rule applies when you're **building a custom design system on top of vunor** (your own `defineShortcuts`, component library, or skinned app). Compose with `rounded-base` in your shortcuts instead of introducing a parallel radius variable — otherwise downstream consumers get two knobs to turn (yours and vunor's), and `baseRadius: '0'` doesn't make the UI flat.

If you need more than one radius size in your design, reach first for the **`rounded-r0..r4`** ladder — it derives from `baseRadius` directly and honours the single-knob contract (every step collapses to `0` when `baseRadius: '0'`). See the next subsection. Use spacing-derived radii (`rounded-$xxs` … `rounded-$xxl`) only when you specifically want a spacing-tied corner that tracks `spacingFactor` instead of `baseRadius`. Avoid literal pixels unless the shape is intentionally fixed (pill, full circle).

#### Radius ladder — `rounded-r0..r4`

Five-step scale derived from `baseRadius`. Every step resolves to `0` when `baseRadius: '0'`, so the "flat everything" preset stays flat.

| Token | Formula | At `baseRadius: 8px` | At `baseRadius: 0.618em` (default) | At `baseRadius: 0` | Typical use |
|-------|---------|----------------------|------------------------------------|--------------------|-------------|
| `rounded-r0` | `min(base, clamp(2px, base/2, 4px))` — always emitted in `px` | `4px` | `4px` | `0` | chips, checkboxes, tight indicator pills |
| `rounded-r1` | `base × 1` (same as `rounded-base`) | `8px` | `0.618em` | `0` | buttons, inputs, default controls |
| `rounded-r2` | `base × 1.5` | `12px` | `0.927em` | `0` | popovers, toasts, small containers |
| `rounded-r3` | `base × 2` | `16px` | `1.236em` | `0` | dialogs, cards, emphasized surfaces |
| `rounded-r4` | `base × 2.5` | `20px` | `1.545em` | `0` | hero surfaces, very-rounded panels |

Notes:

- **`r0` is always `px`.** Its whole purpose is an absolute floor (2px) and ceiling (4px), so it must not drift with the element's font-size. `rounded-r0` on a `text-h1` renders 4px; `rounded-r0` on a `text-caption` also renders 4px.
- **`r1..r4` preserve the input unit.** If `baseRadius` is em, they're em (scales with element font-size, same as `rounded-base` has always done). If `baseRadius` is px, they're px.
- **`rounded-base` and `rounded-r1` are equivalent** — both emit the `baseRadius` literal. Use whichever reads better in context; `r1` is the canonical form in the ladder.
- **Don't mix with `rounded-[4px]`.** Hardcoded literals break the single-knob contract. Use `rounded-r0` for chip-sized corners and `rounded-r3` for dialog-sized corners.

```html
<VuCheckbox />                              <!-- rounded-r0 internally -->
<button class="c8-filled h-fingertip">Save</button>  <!-- c8-filled = rounded-r1 -->
<VuDialog class="rounded-r3">…</VuDialog>   <!-- dialog-sized radius -->
<div class="rounded-r2">Popover content</div>
```

When building a custom design system on top of vunor, prefer the r-ladder over introducing parallel CSS variables — downstream consumers of your components get `baseRadius: '0' ⇒ flat UI` behaviour for free.

### `borderOpacity`

Opacity of the default border colour, from `0` to `1`. Default `0.25`. It is the `--un-border-opacity` set on `:root`, so a `border` with no colour class draws a translucent line at this opacity (see [cards.md](cards.md)). `ring-current-border` and `shadow-current-border` without `/N` read the same value.

```ts
presetVunor({ borderOpacity: 0.4 })   // stronger default borders
```

The colour of that line is the palette's `grey-500` (`--un-default-border-color` on `:root`), the same grey `layer-*` sets as the current border, so a tinted `palette.colors.grey` tints every colourless border too. For a fixed colour that ignores the palette, set the variable in your CSS: `html:root { --un-default-border-color: rgb(150 150 150 / var(--un-border-opacity)) }` (`html:root` outranks vunor's `:root`, whatever order the stylesheets load in).

### `fingertip`

Touch-target sizes consumed by `h-fingertip`, `min-w-fingertip`, `rounded-fingertip-half`, `lh-fingertip`, etc.

```ts
fingertip: {
  xs: '1.854em',  // 3em / 1.618  — icon-sized controls
  s:  '2.358em',  // 3em / √1.618 — compact
  m:  '3em',      // standard ~48px touch target
  l:  '3.5em',    // larger
  xl: '4em',      // extra large
}
```

The active size is exposed as `--v-fingertip` and `--v-fingertip-half`. Apply `fingertip-{size}` to switch the active size for a subtree:

```html
<div class="fingertip-xs">          <!-- compact -->
  <button class="h-fingertip">…</button>
</div>
```

Each size is also a runtime variable on `:root`, which the sized utilities read (`h-fingertip-s` is `height: var(--v-fingertip-s)`):

| Variable | Default | Read by |
|----------|---------|---------|
| `--v-fingertip` | `fingertip.m` | `h-fingertip`, `size-fingertip`, … (every vunor button and input) |
| `--v-fingertip-half` | half of `fingertip.m` | `px-fingertip-half`, `rounded-fingertip-half` |
| `--v-fingertip-xs` … `--v-fingertip-xl` | `fingertip.xs` … `fingertip.xl` | `h-fingertip-s`, `size-fingertip-xs`, `fingertip-m`, … |

So one CSS rule gives every control 44 px tap targets on a touch screen, with no change on a mouse:

```css
@media (pointer: coarse) {
  html:root {
    --v-fingertip: 44px;
    --v-fingertip-half: 22px;
    --v-fingertip-s: 44px;
    --v-fingertip-m: 44px;
  }
}
```

`html:root` outranks vunor's own `:root`, which declares the same variables, whatever order the stylesheets load in. Use `max(3em, 44px)` instead of `44px` to never go below the em size on a large font (a non-literal `fingertip.m` in the preset is fine too: its half becomes `calc(… / 2)`). Leave `--v-fingertip-xs` alone unless its controls are tap targets too: it is the visible size of small icon buttons (a chip's remove button), so raising it makes them large.

### `cardSpacingFactor`

Multipliers applied when `card-{level}` computes `--card-spacing` from the heading's corrected font height.

```ts
cardSpacingFactor: { regular: 1, dense: 0.6 }
```

`regular` is the default padding multiplier; `dense` kicks in when the card has the `card-dense` class (or `<VuCard dense />`). Either number alone keeps the default of the other one. See [cards.md](cards.md).

## Typography

### `actualFontHeightFactor` and `actualFontHeightTopBottomRatio`

Real fonts don't fill the em-box edge to edge. The actual glyph height is some fraction of the declared font-size, and isn't necessarily centered.

| Option | Effect |
|--------|--------|
| `actualFontHeightFactor` | Real glyph height as fraction of font-size. `1` = fills the em-box; `0.76` matches Inter, `0.72` matches Roboto. |
| `actualFontHeightTopBottomRatio` | Where the optical center sits. `0.5` = centered; `0.52` slightly biased to the bottom. |

These two numbers feed into `--font-tc` and `--font-bc` (top/bottom correction) for every typography level, which `text-mt-*` / `text-mb-*` use to apply optically-correct margins. If your headings sit too high or too low above paragraphs, tune these. Inter at `actualFontHeightFactor: 0.76, actualFontHeightTopBottomRatio: 0.5` is a good starting point.

### `typography`

Per-level overrides. Each entry uses the schema:

```ts
typography: {
  h1: {
    size: 4,                         // em
    weight: 300,
    boldWeight: 700,
    height: 1.2,                     // line-height ratio
    spacing: -0.025,                 // letter-spacing em
    actualHeightFactor: 0.78,        // optional per-level font-metrics override
    actualHeightTopBottomRatio: 0.5,
    font: 'Inter, sans-serif',       // font-family for this level
    css: { 'font-variant-numeric': 'tabular-nums' },  // extra declarations, merged last
  },
  body:  { height: 1.75 },
  label: { weight: 600 },
}
```

Names: `h1, h2, h3, h4, h5, h6, subheading, body-l, body, body-s, callout, label, caption, overline`.

Each entry generates a `text-{name}` UnoCSS utility plus a spacing token of the same name. See [typography.md](typography.md) for the full table and defaults.

`font` is emitted as a `font-family` declaration on that utility, and every `css` entry is merged into it. `css` is applied last, so it wins over both the computed declarations and `font`.

A level's `font` also reaches `text-card-header` when that level is selected with `card-{level}` — it travels as `--card-heading-font`. Arbitrary `css` does **not**: the `card-*` rule projects the level's declarations into `--card-heading-*` variables field by field, so only the properties it names can cross.

## Layers (per-mode reverse)

```ts
layers: {
  reverseLight: false,  // light mode: layer-0 is lightest
  reverseDark:  false,  // dark mode:  layer-0 is darkest
}
```

Switching either to `true` flips the order. Common pattern: the *outer* surface should always be the most extreme (lightest in light mode, darkest in dark mode), so the defaults are usually correct.

`surface-0..4` and `c8-chrome` follow the same order: `surface-N` has the background of `layer-N`, and `c8-chrome` (a `surface-0` button) steps to the `layer-1` background on hover and selection and `layer-2` on press. With `reverseDark: true`, dark mode counts from `dark-4`: a chrome button in a `layer-0` dialog has the dialog's colour and hovers one step darker.

## Base styles (`baseStyles`)

Besides classes, the preset styles a few page-level elements:

| Rule | What it sets |
|------|--------------|
| `body` | the `body` typography level: font-size, weight, line-height, letter-spacing, and the level's `font` (font-family) and `css` declarations |
| `figcaption` | the `caption` level (same properties) |
| `h1` … `h6` | the matching level (same properties), so a bare `<h2>` reads like `text-h2` |
| `::-webkit-scrollbar*` | thin rounded scrollbars, light and dark |

`baseStyles` defaults to `true`. Set it to `false` when the app styles its own page and wants vunor only for shortcuts, semantic classes and the theme:

```ts
presetVunor({ baseStyles: false })
```

With `false`, those element rules are not emitted. Every shortcut, semantic class and utility compiles to the same CSS, and the variables they read stay: the `:root` theme variables (the default `scope-neutral` palette, `--v-fingertip` and the sized `--v-fingertip-*`, the default border color), the `.dark` rule that sets the dark-mode accent text (`--current-hl-text`) and, on `body`, the body level's typography variables (`--font-size`, `--font-bold`, `--font-corrected`, `--font-tc`, `--font-bc`) in a rule that sets nothing else.

What changes is what the element rules did:

- `body`, headings, `figcaption` and scrollbars take the app's (or the browser's) styles, and text without a `text-*` class (also inside components) inherits the app's body font.
- Typography you set through the preset only reaches elements through classes: with `typography: { body: { font: 'Inter' } }`, the page does not use Inter unless the app sets it (or an element has `text-body`). The same goes for a level's `css`.
- A bare `<h1>` … `<h6>` or `<figcaption>` gets the body level's variables and the app's line-height, so `text-mt-*` / `text-mb-*` and `fw-$bold` on it use body metrics. Where exact spacing matters, add the class (`text-body`, `text-h2`, …).

## Animation

```ts
animation: {
  durations: {
    'slide-down-and-fade': '.15s',
    'dialog-in': '.15s',
    'easy-zoom-in': '.15s',
    'progress-bar': '4s',
    'blinking': '1s',
    'hide': '.1s',
    /* … */
  },
  keyframes: {
    'dialog-in': '{from { opacity: 0; transform: scale(0.9) } to { opacity: 1; transform: scale(1) }}',
    /* … */
  },
}
```

Used by Dialog, AppToasts, ProgressBar, DatePicker, Loading, etc. Override individual durations/keyframes by passing partial entries — `defu` merges with the defaults.

## Putting it together — example custom theme

```ts
// uno.config.ts
import { defineConfig } from 'unocss'
import { presetVunor, vunorShortcuts } from 'vunor/theme'

export default defineConfig({
  presets: [
    presetVunor({
      // tighter density throughout
      baseRadius: '0.4em',
      fingertip:  { xs: '0.625em', s: '1em', m: '2.5em', l: '3em', xl: '3.5em' },
      cardSpacingFactor: { regular: 0.85, dense: 0.55 },

      // Inter font correction
      actualFontHeightFactor: 0.76,
      actualFontHeightTopBottomRatio: 0.5,

      typography: {
        h1: { size: 3.5, weight: 300 },
        h2: { size: 2.25 },
        body: { height: 1.6 },
      },

      palette: {
        // brand swap
        colors: {
          primary:   '#6B4EFF',
          secondary: '#FF8A4C',
          good:      '#22C55E',
          warn:      '#F59E0B',
          error:     '#EF4444',
        },
        // higher contrast layers
        layersDepth: 0.12,
        // a custom surface
        surfaces: {
          ghost: ['scope-light-1', 'scope-dark-2', 'scope-light-3',
                  'scope-dark-1', 'scope-light-2', 'scope-dark-3'],
        },
      },
    }),
  ],
  shortcuts: [vunorShortcuts()],
})
```

## Inspecting the live theme

`@vunor/vue` has a `<VuDevTools>` panel to try palette options (seed colors, saturation, vividness, flatness, layersDepth, lightest/darkest) on the running page. It works with the Vite dev server only and does not export a config: copy the values you like into `presetVunor({ palette })`.

```vue
<VuDevTools />
```

To compute a palette in your own code, use `generatePalette()` from `vunor/palette`: it takes the same `palette` options and returns `{ colors }` with keys such as `primary-500`.

The preset also embeds the active `paletteOpts` JSON into a sentinel preflight (`__vunor_palette_options { background-image: url("data:…base64,…") }`) so external tooling can read the resolved configuration.
