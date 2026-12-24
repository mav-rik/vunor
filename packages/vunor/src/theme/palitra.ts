import { color, palitra } from '@prostojs/palitra'
import defu from 'defu'

import { CURRENT_SLOTS, layerN } from './rules/palette'
import { toUnoShortcut } from './utils/shortcut-obj'

import type { TVunorTheme } from './theme'
import type { TPalitraColor, TPalitraOptions, TScaleOptionsInput } from '@prostojs/palitra'
import type { UserShortcuts } from 'unocss'

export interface TVunorPaletteColor {
  /**
   * css color
   */
  color?: string

  /**
   * when true, creates a color with no suffix that matches the input color
   */
  preserveInputColor?: boolean

  /**
   * Saturation on dark/light ends
   */
  saturate?: { dark?: number; light?: number }

  /**
   * Vividness on dark/light ends
   */
  vivid?: { dark?: number; light?: number }

  /**
   * Per-color override for perceptual flatness.
   *
   * See {@link TVunorPaletteOptions.flatness}.
   */
  flatness?: number
}

export interface TVunorPaletteOptions {
  colors?: {
    primary?: TVunorPaletteColor | string
    secondary?: TVunorPaletteColor | string
    grey?: TVunorPaletteColor | string
    neutral?: TVunorPaletteColor | string // neutral
    good?: TVunorPaletteColor | string // positive
    warn?: TVunorPaletteColor | string // warning
    error?: TVunorPaletteColor | string // negative
  }

  /**
   * The lightest value of palette
   *
   * @default 0.97
   */
  lightest?: number

  /**
   * The darkest value of palette
   *
   * @default 0.24
   */
  darkest?: number

  /**
   * layer-[0] to layer-[4] brightness depth
   *
   * @default 0.08
   */
  layersDepth?: number

  /**
   * Controls how strongly shades are normalized for perceptual uniformity.
   *
   * Forwarded to `@prostojs/palitra`'s `flatness` option and used as the
   * default for both the main palette and the layer palette (each can override
   * via `mainPalette.flatness` / `layerPalette.flatness`, and individual colors
   * can override via `colors.<name>.flatness`).
   *
   * - `1` — fully flat: every shade hits its target perceptual brightness
   *   exactly, so steps feel evenly spaced across any hue.
   * - `0` — no normalization: shades follow a raw HSL ramp and each hue keeps
   *   its natural perceptual weight (yellows read bright, blues read dark).
   * - Values in between blend the two.
   *
   * @default 1
   */
  flatness?: number

  /**
   * Advanced main palette configuration
   */
  mainPalette?: TVunorMainPaletteAdvanced

  /**
   * Advanced layer palette configuration
   */
  layerPalette?: TVunorLayerPaletteAdvanced

  /**
   * Surfaces configuration
   */
  surfaces?: Record<string, TVunorSurfaceConfig | ReadonlyArray<string>>
}

/**
 * Surface configuration
 *
 * [bg, text, border, dark:bg, dark:text, dark:border]
 *
 * An imported JSON file types it as `string[]`: `surfaces` takes that, too, and
 * `generatePalette` checks that there are six.
 */
export type TVunorSurfaceConfig = [string, string, string, string, string, string]

export interface TVunorMainPaletteAdvanced {
  /**
   * when true, creates a color with no suffix that matches the input color
   *
   * @default false
   */
  preserveInputColor?: boolean

  /**
   * Override perceptual flatness for the main palette only.
   *
   * Falls back to the top-level {@link TVunorPaletteOptions.flatness}.
   */
  flatness?: number

  /**
   * Luminance options
   */
  luminance?: {
    /**
     * From dark
     *
     * @default darkest + layersDepth + 0.02
     */
    dark?: number

    /**
     * To light
     *
     * @default lightest
     */
    light?: number

    /**
     * Use middle color
     *
     * Forces middle color (500) brightness from `middle` prop
     *
     * @default true
     */
    useMiddle?: boolean

    /**
     * @default 0.62
     */
    middle?: number
  }

  /**
   * Saturation on dark/light ends
   */
  saturate?: {
    /**
     * @default -0.25
     */
    dark?: number
    /**
     * @default -0.25
     */
    light?: number
  }

  /**
   * Vividness on dark/light ends
   */
  vivid?: {
    /**
     * @default 0.1
     */
    dark?: number
    /**
     * @default 0.2
     */
    light?: number
  }
}
export interface TVunorLayerPaletteAdvanced {
  /**
   * desaturate main palette before rendering layers
   *
   * when 1 - no desaturation
   *
   * when 0.5 - two times less saturation
   *
   * @default 0.2
   */
  desaturate?: number

  /**
   * Override perceptual flatness for the layer palette only.
   *
   * Falls back to the top-level {@link TVunorPaletteOptions.flatness}.
   */
  flatness?: number

  /**
   * Luminance range of the dark-mode layers (`dark-0` to `dark-4`). The
   * light-mode layers span the same width, ending at {@link lightEnd}, unless
   * {@link lightDepth} sets theirs.
   */
  luminance?: {
    /**
     * From dark
     *
     * @default darkest
     */
    dark?: number

    /**
     * To light
     *
     * @default darkest + layersDepth
     */
    light?: number
  }

  /**
   * Luminance of `light-0`, the lightest layer (the light-mode page). `1` makes
   * it pure white; below `1` it is an off-white tinted like the other layers
   * (a warm `neutral` gives a warm "paper" page).
   *
   * Between `0.975` and `1`, or the preset throws: lower, accent text (each
   * colour's 700, `text-current-hl`) on `light-4` drops below WCAG AA (4.5:1)
   * with the default palette.
   *
   * @default 1
   */
  lightEnd?: number

  /**
   * Luminance range of the light-mode layers, `light-0` down to `light-4`: set
   * it to change the depth of the dark-mode layers alone.
   *
   * From `0` to `lightEnd - 0.895`, or the preset throws: deeper, accent text on
   * `light-4` drops below WCAG AA (see {@link lightEnd}).
   *
   * @default the dark-mode layers' range (`luminance.light - luminance.dark`)
   */
  lightDepth?: number

  /**
   * Saturation added at the dark/light ends of the layer ramp (`dark-0`,
   * `dark-4`, `light-0`, `light-4`), after `desaturate`. `0` keeps the palette's
   * tint on every layer; `-0.2` turns the ends grey
   * whatever the palette.
   */
  saturate?: {
    /**
     * @default 0
     */
    dark?: number
    /**
     * @default 0
     */
    light?: number
  }

  /**
   * Vividness on dark/light ends
   */
  vivid?: {
    /**
     * @default 0
     */
    dark?: number
    /**
     * @default 0
     */
    light?: number
  }
}

const defaultOpts: Required<TVunorPaletteOptions & { colors: TVunorPaletteColor }> = {
  colors: {
    primary: { color: '#004eaf', preserveInputColor: true, saturate: { dark: -0.2, light: -0.2 } },
    grey: { color: '#858892', saturate: { dark: 0, light: 0 } },
    secondary: { color: '#edd812', vivid: { dark: 0.4, light: 0.4 } },
    neutral: { color: '#5da0c5', vivid: { dark: 0.1, light: 0.1 } },
    good: { color: '#7bc76a', vivid: { dark: 0.2, light: 0.5 } },
    warn: { color: '#ef9421', vivid: { dark: 0.2, light: 0.3 } },
    error: { color: '#bf5a5f' },
  },
  lightest: 0.97,
  darkest: 0.24,
  layersDepth: 0.08,
  flatness: 1,
  mainPalette: {
    preserveInputColor: false,
    luminance: {
      useMiddle: true,
      middle: 0.62,
    },
    saturate: { dark: -0.25, light: -0.25 },
    vivid: { dark: 0.1, light: 0.2 },
  },
  layerPalette: {
    desaturate: 0.2,
    saturate: { dark: 0, light: 0 },
    vivid: { dark: 0, light: 0 },
  },
  surfaces: {
    //    |   bg        |    text          |   border         | dark:bg      |  dark:text       | dark:border      |
    '0': [
      'scope-light-0',
      'scope-dark-1',
      'scope-color-100',
      'scope-dark-0',
      'scope-light-1',
      'scope-color-800',
    ],
    '1': [
      'scope-light-1',
      'scope-dark-1',
      'scope-color-100',
      'scope-dark-1',
      'scope-light-1',
      'scope-color-800',
    ],
    '2': [
      'scope-light-2',
      'scope-dark-1',
      'scope-color-100',
      'scope-dark-2',
      'scope-light-1',
      'scope-color-800',
    ],
    '3': [
      'scope-light-3',
      'scope-dark-1',
      'scope-color-100',
      'scope-dark-3',
      'scope-light-1',
      'scope-color-800',
    ],
    '4': [
      'scope-light-4',
      'scope-dark-1',
      'scope-color-100',
      'scope-dark-4',
      'scope-light-1',
      'scope-color-800',
    ],
    '50': [
      'scope-color-50',
      'scope-color-700',
      'scope-color-200',
      'scope-color-900',
      'scope-color-200',
      'scope-color-500',
    ],
    '100': [
      'scope-color-100',
      'scope-color-800',
      'scope-color-200',
      'scope-color-800',
      'scope-color-200',
      'scope-color-500',
    ],
    '200': [
      'scope-color-200',
      'scope-color-800',
      'scope-color-400',
      'scope-color-700',
      'scope-color-100',
      'scope-color-400',
    ],
    '300': [
      'scope-color-300',
      'scope-color-900',
      'scope-color-500',
      'scope-color-600',
      'scope-color-100',
      'scope-color-300',
    ],
    '400': [
      'scope-color-400',
      'scope-color-50',
      'scope-color-200',
      'scope-color-500',
      'scope-color-50',
      'scope-color-200',
    ],
    '500': [
      'scope-color-500',
      'scope-color-50',
      'scope-color-200',
      'scope-color-400',
      'scope-color-50',
      'scope-color-100',
    ],
    '600': [
      'scope-color-600',
      'scope-color-100',
      'scope-color-300',
      'scope-color-300',
      'scope-color-900',
      'scope-color-700',
    ],
    '700': [
      'scope-color-700',
      'scope-color-100',
      'scope-color-300',
      'scope-color-200',
      'scope-color-800',
      'scope-color-600',
    ],
    '800': [
      'scope-color-800',
      'scope-color-200',
      'scope-color-400',
      'scope-color-100',
      'scope-color-800',
      'scope-color-500',
    ],
    '900': [
      'scope-color-900',
      'scope-color-200',
      'scope-color-400',
      'scope-color-50',
      'scope-color-700',
      'scope-color-500',
    ],
  },
}

/** Lowest `layerPalette.lightEnd` (at 0.97 a warm `neutral`'s 700s already miss AA on `light-4`). */
export const MIN_LIGHT_END = 0.975

/** Lowest luminance of `light-4` an explicit `layerPalette.lightDepth` may reach. */
const MIN_LIGHT_4 = 0.895

/** A list from a JSON file can have any length. */
function checkSurfaces(surfaces: TVunorPaletteOptions['surfaces'] = {}) {
  for (const [name, classes] of Object.entries(surfaces)) {
    if (classes.length !== 6) {
      throw new Error(
        `[vunor] palette.surfaces.${name} must have six classes (got ${classes.length}): ` +
          'background, text and border for light mode, then the same for dark mode'
      )
    }
  }
}

export function generatePalette(_opts?: TVunorPaletteOptions) {
  // transform _opts.colors to TPaletteColor (in case if it is strings)
  const _colors = Object.fromEntries(
    Object.entries(_opts?.colors ?? {}).map(([key, col]) => [
      key,
      typeof col === 'string' ? { color: col } : col,
    ])
  )
  checkSurfaces(_opts?.surfaces)
  const opts = defu({ ..._opts, colors: _colors }, defaultOpts) as typeof defaultOpts
  // The defaults of `lightEnd` and `lightDepth` live here, not in `defaultOpts`: the resolved
  // options are serialized into the generated CSS, and an unset one adds nothing to it.
  const lightEnd = opts.layerPalette.lightEnd ?? 1
  if (!(lightEnd >= MIN_LIGHT_END && lightEnd <= 1)) {
    throw new Error(
      `[vunor] palette.layerPalette.lightEnd must be from ${MIN_LIGHT_END} to 1 (got ${lightEnd}): ` +
        `below ${MIN_LIGHT_END}, accent text on the light layers falls under WCAG AA (4.5:1)`
    )
  }
  const { lightDepth } = opts.layerPalette
  const maxLightDepth = Number((lightEnd - MIN_LIGHT_4).toFixed(6))
  if (lightDepth !== undefined && !(lightDepth >= 0 && lightDepth <= maxLightDepth)) {
    throw new Error(
      `[vunor] palette.layerPalette.lightDepth must be from 0 to ${maxLightDepth} with lightEnd ` +
        `${lightEnd} (got ${lightDepth}): deeper, accent text on light-4 falls under WCAG AA (4.5:1)`
    )
  }

  // dark bg
  const layerFlatness = opts.layerPalette.flatness ?? opts.flatness
  const lumDark = opts.layerPalette.luminance?.dark ?? opts.darkest
  const lumLight = opts.layerPalette.luminance?.light ?? opts.darkest + opts.layersDepth
  const bgOptions: TScaleOptionsInput & TPalitraOptions = {
    count: 5,
    preserveInputColor: false,
    flatness: layerFlatness,
    luminance: { dark: lumDark, light: lumLight, useMiddle: false },
    saturate: opts.layerPalette.saturate,
    vivid: opts.layerPalette.vivid,
    suffixes: ['dark-0', 'dark-1', 'dark-2', 'dark-3', 'dark-4'],
  }
  const darks = palitra(
    multiplySaturation(opts.colors, opts.layerPalette.desaturate),
    bgOptions
  ).toStrings()

  // light bg
  bgOptions.suffixes = ['light-0', 'light-1', 'light-2', 'light-3', 'light-4'].toReversed()
  bgOptions.luminance = {
    dark: lightEnd - (lightDepth ?? lumLight - lumDark),
    light: lightEnd,
    useMiddle: false,
  }
  const lights = palitra(
    multiplySaturation(opts.colors, opts.layerPalette.desaturate),
    bgOptions
  ).toStrings()

  // the rest of the palette
  const colors = palitra(
    {
      primary: opts.colors.primary as TPalitraColor,
      grey: opts.colors.grey as TPalitraColor,
      secondary: opts.colors.secondary as TPalitraColor,
      neutral: opts.colors.neutral as TPalitraColor,
      good: opts.colors.good as TPalitraColor,
      warn: opts.colors.warn as TPalitraColor,
      error: opts.colors.error as TPalitraColor,
    },
    {
      count: 10,
      preserveInputColor: opts.mainPalette.preserveInputColor,
      flatness: opts.mainPalette.flatness ?? opts.flatness,
      luminance: {
        dark: opts.mainPalette.luminance?.dark ?? opts.darkest + opts.layersDepth + 0.02,
        light: opts.mainPalette.luminance?.light ?? opts.lightest,
        useMiddle: opts.mainPalette.luminance?.useMiddle,
        middle: opts.mainPalette.luminance?.middle,
      },
      saturate: opts.mainPalette.saturate,
      vivid: opts.mainPalette.vivid,
    }
  ).toStrings()
  return {
    opts,
    colors: {
      ...darks,
      ...lights,
      ...colors,
    },
    surfaces: opts.surfaces,
  }
}

function multiplySaturation<T extends object>(colors: T, m = 0.5): Record<keyof T, string> {
  const newObj = {} as Record<string, string>
  for (const [key, val] of Object.entries(colors)) {
    const col = typeof val === 'string' ? val : (val as unknown as TVunorPaletteColor).color
    if (col) {
      const [h, s, l] = color(col).hsl()
      newObj[key] = color(h, s * m, l, 'hsl').hex()
    }
  }
  return newObj as Record<keyof T, string>
}

/** What `{target}-layer-N` paints from layer step N: each `current-*` slot, plus direct paints. */
export const LAYER_TARGETS = [
  ...CURRENT_SLOTS.map(slot => `current-${slot}`),
  'bg',
  'text',
  'border',
  'outline',
  'i8-bg',
  'i8-border',
  'i8-outline',
]
const layerTargetRe = new RegExp(`^(${LAYER_TARGETS.join('|')})-layer-([0-4])$`)

// A surface's background that names a layer step (`scope-dark-0`) follows the
// layer orientation, as `layer-N` does, so `surface-0` stays the colour of `layer-0`.
const orientBg = (token: string, side: 'light' | 'dark', reverse?: boolean) => {
  const m = /^scope-(light|dark)-([0-4])$/.exec(token)
  return m?.[1] === side ? `scope-${side}-${layerN(Number(m[2]), reverse)}` : token
}

// Current-* slots for one side of a `layer-N`: bg uses the `bg` side, fg the
// opposite for contrast. hover-step: bg moves one layer further; border lands on -3.
const sideTemplate = (bg: 'light' | 'dark', n: number) => {
  const fg = bg === 'light' ? 'dark' : 'light'
  const hover = Math.min(n + 1, 4)
  return (
    `current-bg-scope-${bg}-${n} current-text-scope-${fg}-0 current-icon-scope-${fg}-0 ` +
    `current-text-muted-scope-${fg}-2 current-icon-muted-scope-${fg}-2 ` +
    `current-bg-hover-scope-${bg}-${hover} current-border-hover-scope-${bg}-3 current-text-hover-scope-${fg}-0`
  )
}

export function getPaletteShortcuts(): UserShortcuts<TVunorTheme> {
  return [
    [
      /^layer-([0-4])$/,
      ([, a], { theme }) => {
        const d = layerN(Number(a), theme.reverseDarkLayers)
        const l = layerN(Number(a), theme.reverseLightLayers)
        const dark = sideTemplate('dark', d)
        return toUnoShortcut({
          '': `${sideTemplate('light', l)} current-border-grey-500 bg-current text-current`,
          'dark:': dark,
          '[&.dark]:': dark,
        })
      },
    ],
    [
      layerTargetRe,
      ([, target, a], { theme }) => {
        const d = layerN(Number(a), theme.reverseDarkLayers)
        const l = layerN(Number(a), theme.reverseLightLayers)
        return toUnoShortcut({
          '': `${target}-scope-light-${l}`,
          'dark:': `${target}-scope-dark-${d}`,
          '[&.dark]:': `${target}-scope-dark-${d}`,
        })
      },
    ],
    [
      /^surface-(.+)$/,
      ([, s], { theme }) => {
        if (!theme.surfaces[s]) {
          return ''
        }
        const [bg, text, border, darkBg, darkText, darkBorder] = theme.surfaces[s]
        const lightBg = orientBg(bg, 'light', theme.reverseLightLayers)
        // The accent text of dark mode, shade 300, reaches only 4.1:1 on an 800
        const accent =
          darkBg === 'scope-color-800' ? ' [--current-hl-surface:var(--scope-color-200)]' : ''
        const dark = `current-bg-${orientBg(darkBg, 'dark', theme.reverseDarkLayers)} current-text-${darkText} current-icon-${darkText} current-border-${darkBorder} shadow-black/30${accent}`
        return toUnoShortcut({
          '': `current-bg-${lightBg} current-text-${text} current-icon-${text} current-border-${border} bg-current text-current border-current icon-current`,
          'dark:': dark,
          '[&.dark]:': dark,
        })
      },
    ],
    {
      surface: 'surface-100',
    },
  ]
}
