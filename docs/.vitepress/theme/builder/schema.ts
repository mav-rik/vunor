import { SCOPES } from '../../vunor/config'

import type { Scope } from '../../vunor/config'

/** The settings a visitor changed, by path: `{ 'palette.darkest': 0.2 }`. */
export type Value = number | string | boolean
export type Values = Record<string, Value>

/** A fixed value, or one that follows other settings. */
type Following<T> = T | ((values: Values) => T)

interface Base {
  /** Where the option stands in the options of `presetVunor()`. */
  path: string
  label: string
  hint?: string
}
export interface NumberControl extends Base {
  kind: 'number'
  min: number
  max: Following<number>
  step: number
  default: Following<number>
}
/** A CSS length. The limits are in `em`. */
export interface LengthControl extends Base {
  kind: 'length'
  min: number
  max: number
  default: string
}
export interface SwitchControl extends Base {
  kind: 'switch'
  default: Following<boolean>
}
export interface ColorControl extends Base {
  kind: 'color'
  default: string
}
export type Control = NumberControl | LengthControl | SwitchControl | ColorControl

export const resolve = <T extends Value>(value: Following<T>, values: Values): T =>
  typeof value === 'function' ? value(values) : value

/** Sums of decimals: 0.24 + 0.08 is 0.32, not 0.32000000000000006. */
export const tidy = (value: number) => Number(value.toFixed(6))

const number = (
  path: string,
  label: string,
  range: [min: number, max: Following<number>, step: number],
  value: Following<number>,
  hint?: string
): NumberControl => ({
  kind: 'number',
  path,
  label,
  min: range[0],
  max: range[1],
  step: range[2],
  default: value,
  hint,
})
const length = (
  path: string,
  label: string,
  [min, max]: [number, number],
  value: string,
  hint?: string
): LengthControl => ({ kind: 'length', path, label, min, max, default: value, hint })
const toggle = (
  path: string,
  label: string,
  value: Following<boolean>,
  hint?: string
): SwitchControl => ({ kind: 'switch', path, label, default: value, hint })

/** The value of another setting, for one that follows it. */
const same = (path: string) => (values: Values) => read(path, values) as number

const PART: [number, number, number] = [0, 1, 0.01]
const SHIFT: [number, number, number] = [-1, 1, 0.01]

/* ---- Colours ---- */

interface ColorDefaults {
  name: string
  color: string
  saturate?: [dark: number, light: number]
  vivid?: [dark: number, light: number]
  exact?: boolean
}
const COLORS: Record<Scope, ColorDefaults> = {
  primary: { name: 'Main', color: '#004eaf', saturate: [-0.2, -0.2], exact: true },
  secondary: { name: 'Second', color: '#edd812', vivid: [0.4, 0.4] },
  good: { name: 'Success', color: '#7bc76a', vivid: [0.2, 0.5] },
  warn: { name: 'Warning', color: '#ef9421', vivid: [0.2, 0.3] },
  error: { name: 'Error', color: '#bf5a5f' },
  neutral: { name: 'Page', color: '#5da0c5', vivid: [0.1, 0.1] },
  grey: { name: 'Grey', color: '#858892', saturate: [0, 0] },
}

const MAIN = 'palette.mainPalette'

function colorGroup(scope: Scope) {
  const { name, color, saturate, vivid, exact } = COLORS[scope]
  const at = `palette.colors.${scope}`
  const ends = (key: string, own?: [number, number]) =>
    (['dark', 'light'] as const).map((end, i) => ({
      path: `${at}.${key}.${end}`,
      value: own ? own[i] : same(`${MAIN}.${key}.${end}`),
    }))
  const [satDark, satLight] = ends('saturate', saturate)
  const [vividDark, vividLight] = ends('vivid', vivid)
  return {
    scope,
    name,
    color: { kind: 'color', path: `${at}.color`, label: name, default: color } as ColorControl,
    more: [
      toggle(
        `${at}.preserveInputColor`,
        'Keep exactly this colour',
        exact ?? ((values: Values) => read(`${MAIN}.preserveInputColor`, values) as boolean),
        `The class bg-${scope} is exactly your colour, and the shades near it follow its brightness.`
      ),
      number(satDark.path, 'Saturation of the dark shades', SHIFT, satDark.value),
      number(satLight.path, 'Saturation of the light shades', SHIFT, satLight.value),
      number(vividDark.path, 'Livelier dark shades', SHIFT, vividDark.value),
      number(vividLight.path, 'Livelier light shades', SHIFT, vividLight.value),
      number(`${at}.flatness`, 'Even brightness', PART, same(`${MAIN}.flatness`)),
    ],
  }
}
export type ColorGroup = ReturnType<typeof colorGroup>

export const COLOR_GROUPS: ColorGroup[] = SCOPES.map(colorGroup)

/* ---- What everybody sees ---- */

export const TEXT_SIZE = 'typography.body.size'

export const BASICS: Control[] = [
  number(
    'spacingFactor',
    'Spacing',
    [1, 2.5, 0.001],
    1.618,
    'Each gap is this many times the one before it.'
  ),
  length('baseRadius', 'Rounding', [0, 3], '0.618em'),
  length('fingertip.m', 'Height of buttons and fields', [1.5, 6], '3em'),
  number(
    TEXT_SIZE,
    'Text size',
    [0.7, 1.4, 0.005],
    1,
    '1 is the size of the browser, mostly 16 px. All else grows with it.'
  ),
]

/* ---- What folds open ---- */

/** The deepest light layers with which Vunor still builds: accent text stays readable on them. */
const maxLightDepth = (values: Values) =>
  tidy((read('palette.layerPalette.lightEnd', values) as number) - 0.895)

const depth = (values: Values) =>
  tidy(
    (read('palette.layerPalette.luminance.light', values) as number) -
      (read('palette.layerPalette.luminance.dark', values) as number)
  )
const plusDepth = (more: number) => (values: Values) =>
  tidy(
    (read('palette.darkest', values) as number) +
      (read('palette.layersDepth', values) as number) +
      more
  )

const LAYER = 'palette.layerPalette'

export interface Group {
  name: string
  about: string
  controls: Control[]
}

export const GROUPS: Group[] = [
  {
    name: 'Light and dark',
    about: 'How far the colours and the layers reach.',
    controls: [
      number(
        'palette.lightest',
        'Lightest shade',
        [0.85, 1, 0.001],
        0.97,
        'Brightness of shade 50.'
      ),
      number(
        'palette.darkest',
        'Darkest layer',
        [0.05, 0.4, 0.001],
        0.24,
        'The page in dark mode.'
      ),
      number(
        'palette.layersDepth',
        'Difference between layers',
        [0, 0.2, 0.001],
        0.08,
        'From layer-0 to layer-4.'
      ),
      number(
        'palette.flatness',
        'Even brightness',
        PART,
        1,
        'At 1, shade 500 is equally bright in every colour.'
      ),
    ],
  },
  {
    name: 'All shades',
    about: 'The shades 50 to 900 of every colour.',
    controls: [
      number(
        `${MAIN}.luminance.light`,
        'Brightness of shade 50',
        [0.8, 1, 0.001],
        same('palette.lightest')
      ),
      number(`${MAIN}.luminance.middle`, 'Brightness of shade 500', [0.4, 0.8, 0.001], 0.62),
      number(
        `${MAIN}.luminance.dark`,
        'Brightness of shade 900',
        [0.05, 0.6, 0.001],
        plusDepth(0.02)
      ),
      toggle(
        `${MAIN}.luminance.useMiddle`,
        'Set shade 500 by itself',
        true,
        'Off: it lies between the two ends.'
      ),
      number(`${MAIN}.saturate.dark`, 'Saturation of the dark shades', SHIFT, -0.25),
      number(`${MAIN}.saturate.light`, 'Saturation of the light shades', SHIFT, -0.25),
      number(`${MAIN}.vivid.dark`, 'Livelier dark shades', SHIFT, 0.1),
      number(`${MAIN}.vivid.light`, 'Livelier light shades', SHIFT, 0.2),
      number(`${MAIN}.flatness`, 'Even brightness', PART, same('palette.flatness')),
      toggle(`${MAIN}.preserveInputColor`, 'Keep all colours exactly', false),
    ],
  },
  {
    name: 'Pages and layers',
    about: 'The grounds that lie on top of each other.',
    controls: [
      number(
        `${LAYER}.desaturate`,
        'Colour in the layers',
        PART,
        0.2,
        '0 is grey, 1 is the full colour.'
      ),
      number(
        `${LAYER}.lightEnd`,
        'Light page',
        [0.975, 1, 0.001],
        1,
        '1 is white. Below it, the page gets a tint.'
      ),
      number(
        `${LAYER}.lightDepth`,
        'Difference between light layers',
        [0, maxLightDepth, 0.001],
        depth
      ),
      number(
        `${LAYER}.luminance.dark`,
        'Darkest layer in dark mode',
        [0.05, 0.5, 0.001],
        same('palette.darkest')
      ),
      number(
        `${LAYER}.luminance.light`,
        'Lightest layer in dark mode',
        [0.05, 0.6, 0.001],
        plusDepth(0)
      ),
      number(`${LAYER}.saturate.dark`, 'Saturation at the dark end', SHIFT, 0),
      number(`${LAYER}.saturate.light`, 'Saturation at the light end', SHIFT, 0),
      number(`${LAYER}.vivid.dark`, 'Livelier dark end', SHIFT, 0),
      number(`${LAYER}.vivid.light`, 'Livelier light end', SHIFT, 0),
      number(`${LAYER}.flatness`, 'Even brightness', PART, same('palette.flatness')),
      toggle(
        'layers.reverseLight',
        'Turn the light layers round',
        false,
        'layer-0 becomes the deepest.'
      ),
      toggle(
        'layers.reverseDark',
        'Turn the dark layers round',
        false,
        'layer-0 becomes the lightest.'
      ),
    ],
  },
  {
    name: 'Heights, cards and borders',
    about: 'The other sizes of buttons and fields, and more.',
    controls: [
      length('fingertip.xs', 'Height, extra small', [1, 6], '1.854em'),
      length('fingertip.s', 'Height, small', [1, 6], '2.358em'),
      length('fingertip.l', 'Height, large', [1, 6], '3.5em'),
      length('fingertip.xl', 'Height, extra large', [1, 6], '4em'),
      number('cardSpacingFactor.regular', 'Room in a card', [0, 3, 0.01], 1),
      number('cardSpacingFactor.dense', 'Room in a dense card', [0, 3, 0.01], 0.6),
      number('borderOpacity', 'Strength of borders', PART, 0.25),
    ],
  },
]

/* ---- Text styles ---- */

const k = (n: number) => 1.618 ** n

type Style = [weight: number, bold: number, size: number, height: number, spacing: number]
const STYLES: Record<string, Style> = {
  'h1': [400, 700, k(3.5), k(0.5), -0.025],
  'h2': [400, 700, k(2.5), k(0.5), -0.022],
  'h3': [400, 700, k(2), k(0.5), -0.022],
  'h4': [400, 600, k(1), k(0.5), -0.02],
  'h5': [400, 600, k(0.5), k(0.5), -0.017],
  'h6': [600, 700, k(0.25), k(0.5), -0.014],
  'subheading': [400, 600, k(-0.2), k(0.5), -0.007],
  'body-l': [400, 600, k(0.5), k(0.75), -0.014],
  'body': [400, 600, 1, k(0.75), -0.011],
  'body-s': [400, 600, k(-0.5), k(1), 0],
  'callout': [400, 600, k(-0.25), k(0.5), -0.009],
  'label': [500, 700, k(-0.25), k(0.5), -0.004],
  'caption': [400, 600, k(-0.5), k(0.5), -0.007],
  'overline': [400, 600, k(-0.5), k(0.5), 0.0618],
}
export const TEXT_STYLES = Object.keys(STYLES)

export const FONT: Control[] = [
  number(
    'actualFontHeightFactor',
    'Height of the letters',
    [0.4, 1.3, 0.01],
    1,
    'As a part of the text size. Inter: 0.76.'
  ),
  number(
    'actualFontHeightTopBottomRatio',
    'Place of the letters in the line',
    [0.2, 0.8, 0.01],
    0.52,
    '0.5 is the middle.'
  ),
]

export const textControls = (style: string): Control[] => {
  const [weight, bold, size, height, spacing] = STYLES[style]
  const at = `typography.${style}`
  return [
    ...(style === 'body'
      ? []
      : [number(`${at}.size`, 'Size', [0.4, 8, 0.01], size, 'In em: times the text around it.')]),
    number(`${at}.weight`, 'Weight', [100, 900, 50], weight),
    number(`${at}.boldWeight`, 'Weight of bold text', [100, 900, 50], bold),
    number(`${at}.height`, 'Line height', [0.8, 3, 0.01], height),
    number(`${at}.spacing`, 'Space between letters', [-0.1, 0.3, 0.001], spacing),
  ]
}

/* ---- All together ---- */

/** In the order in which they stand in the file. */
export const CONTROLS = new Map<string, Control>(
  [
    ...COLOR_GROUPS.flatMap(group => [group.color, ...group.more]),
    ...GROUPS.slice(0, 3).flatMap(group => group.controls),
    ...BASICS.filter(control => control.path !== TEXT_SIZE),
    ...GROUPS.slice(3).flatMap(group => group.controls),
    ...FONT,
    ...TEXT_STYLES.flatMap(style => [
      ...(style === 'body' ? [BASICS.find(control => control.path === TEXT_SIZE)!] : []),
      ...textControls(style),
    ]),
  ].map(control => [control.path, control])
)

/** What applies: the changed value, or the default. */
export function read(path: string, values: Values): Value {
  return values[path] ?? resolve<Value>(CONTROLS.get(path)!.default as Following<Value>, values)
}

/** Options of `presetVunor()` that need a word, a list or CSS: they stay in `uno.config.ts`. */
export const ELSEWHERE = [
  /^palette\.surfaces$/,
  /^animation$/,
  /^baseStyles$/,
  /^typography\.[\w-]+\.(?:font|css|actualHeightFactor|actualHeightTopBottomRatio)$/,
]
