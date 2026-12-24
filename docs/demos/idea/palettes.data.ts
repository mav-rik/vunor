import { generatePalette } from 'vunor/palette'

import type { TVunorPaletteOptions } from 'vunor/theme'

/** Colours for the pictures, computed by Vunor when the site is built. */
export interface Swatch {
  hex: string
  /** Brightness as the eye sees it: the L of Oklab, 0 to 1 */
  brightness: number
  /** Contrast of white text, rounded down */
  white: string
}

const ROLES = ['primary', 'secondary', 'good', 'warn', 'error'] as const
const SHADES = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900]
const LAYERS = [0, 1, 2, 3, 4]

function swatch(hex: string): Swatch {
  const [r, g, b] = [1, 3, 5]
    .map(i => Number.parseInt(hex.slice(i, i + 2), 16) / 255)
    .map(v => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b)
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b)
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b)
  const contrast = 1.05 / (0.2126 * r + 0.7152 * g + 0.0722 * b + 0.05)
  return {
    hex,
    brightness: 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    white: (Math.floor(contrast * 10) / 10).toFixed(1),
  }
}

/** The hue and saturation of a colour, with another HSL lightness. */
function withLightness(hex: string, lightness: number): string {
  const [r, g, b] = [1, 3, 5].map(i => Number.parseInt(hex.slice(i, i + 2), 16) / 255)
  const max = Math.max(r, g, b)
  const min = Math.min(r, g, b)
  const saturation = (max - min) / (1 - Math.abs(max + min - 1))
  const hue =
    max === r
      ? ((g - b) / (max - min) + 6) % 6
      : max === g
        ? (b - r) / (max - min) + 2
        : (r - g) / (max - min) + 4
  const channel = (n: number) => {
    const k = (n + hue * 2) % 12
    const value =
      lightness -
      saturation * Math.min(lightness, 1 - lightness) * Math.max(-1, Math.min(k - 3, 9 - k, 1))
    return Math.round(value * 255)
      .toString(16)
      .padStart(2, '0')
  }
  return `#${channel(0)}${channel(8)}${channel(4)}`
}

const ramp = (role: string, options?: TVunorPaletteOptions): Swatch[] => {
  const colors = generatePalette(options).colors as Record<string, string>
  return SHADES.map(shade => swatch(colors[`${role}-${shade}`]))
}

/** The variables that a `scope-*` class sets, for the colours of another theme. */
function scopeVars(role: string, options: TVunorPaletteOptions): Record<string, string> {
  const colors = generatePalette(options).colors as Record<string, string>
  const rgb = (name: string) =>
    [1, 3, 5].map(i => Number.parseInt(colors[`${role}-${name}`].slice(i, i + 2), 16)).join(' ')
  return Object.fromEntries([
    ...SHADES.map(n => [`--scope-color-${n}`, rgb(`${n}`)]),
    ...LAYERS.flatMap(n => [
      [`--scope-light-${n}`, rgb(`light-${n}`)],
      [`--scope-dark-${n}`, rgb(`dark-${n}`)],
    ]),
  ])
}

const BLUE = '#004eaf'
const YELLOW = '#edd812'
const plain = (color: string) => ({ color, preserveInputColor: false })

const loader = {
  load() {
    const { colors, opts } = generatePalette()
    const all = colors as Record<string, string>
    const seeds = opts.colors as unknown as Record<string, { color: string }>
    const neutralEnds = { saturate: { dark: 0, light: 0 }, vivid: { dark: 0, light: 0 } }
    const warn = (extra: object) =>
      ramp('warn', { colors: { warn: { color: '#ef9421', ...neutralEnds, ...extra } } })
    return {
      seeds: Object.fromEntries(Object.entries(seeds).map(([role, { color }]) => [role, color])),
      sameNumber: ROLES.map(role => swatch(withLightness(seeds[role].color, 0.55))),
      sameLook: ROLES.map(role => swatch(all[`${role}-600`])),
      primary: ramp('primary'),
      light: LAYERS.map(n => swatch(all[`primary-light-${n}`])),
      dark: LAYERS.map(n => swatch(all[`primary-dark-${n}`])),
      flatness: [1, 0].map(flatness => ({
        flatness,
        blue: ramp('primary', { flatness, colors: { primary: plain(BLUE) } }),
        yellow: ramp('secondary', { flatness, colors: { secondary: plain(YELLOW) } }),
      })),
      ends: {
        none: warn({}),
        saturate: warn({ saturate: { dark: -0.5, light: -0.5 } }),
        vivid: warn({ vivid: { dark: 1, light: 1 } }),
      },
      exact: {
        off: ramp('secondary'),
        on: ramp('secondary', {
          colors: { secondary: { color: YELLOW, preserveInputColor: true } },
        }),
      },
      themes: ['#004eaf', '#c2185b', '#2e7d32'].map(primary => ({
        primary,
        vars: scopeVars('primary', { colors: { primary } }),
      })),
    }
  },
}
export default loader
export declare const data: ReturnType<typeof loader.load>
