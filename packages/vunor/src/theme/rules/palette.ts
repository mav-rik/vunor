import { color } from '@prostojs/palitra'

import type { TVunorTheme } from '../theme'
import type { Rule } from 'unocss'
import type { Theme } from 'unocss/preset-mini'

export function colorToRgbWithOpacity(c: string) {
  const [r, g, b, _a] = color(c).rgba()
  return `${r} ${g} ${b}`
}

/**
 * What `text-current-hl` paints (`--current-hl-text`) per mode: accent text needs
 * WCAG AA (4.5:1) on the layers, which 500 misses, so it takes the scope's 700 on
 * light and its 300 on dark, as the c8 text colours do. Borders, rings and icons
 * stay on `--current-hl` (500): they need 3:1.
 */
export const HL_TEXT = { light: 'var(--scope-color-700)', dark: 'var(--scope-color-300)' } as const

/** The grey of `text-current-muted` where no layer sets one: 4.5:1 on every layer of the mode. */
export const MUTED_SHADE = { light: 'grey-700', dark: 'grey-400' } as const

/** Layer step N in the orientation `layers.reverseLight` / `reverseDark` sets. */
export const layerN = (n: number, reverse?: boolean) => (reverse ? 4 - n : n)

type TCssColorTarget = 'bg' | 'text' | 'fill' | 'stroke' | 'icon' | 'border' | 'shadow' | 'ring'
function getOpacityVar(key: TCssColorTarget) {
  return {
    bg: '--un-bg-opacity',
    text: '--un-text-opacity',
    fill: '--un-text-opacity',
    stroke: '--un-text-opacity',
    icon: '--un-icon-opacity',
    border: '--un-border-opacity',
    outline: '--un-outline-opacity',
    caret: '--un-caret-opacity',
    shadow: '--un-shadow-opacity',
    ring: '--un-ring-opacity',
  }[key]
}

function getCssTarget(key: TCssColorTarget) {
  return {
    bg: 'background-color',
    text: 'color',
    fill: 'fill',
    stroke: 'stroke',
    icon: 'color',
    border: 'border-color',
    outline: 'outline-color',
    caret: 'caret-color',
    shadow: '--un-shadow-color',
    ring: '--un-ring-color',
  }[key]
}

const SCOPE_SHADES = ['50', '100', '200', '300', '400', '500', '600', '700', '800', '900']
const SCOPE_LAYERS = ['0', '1', '2', '3', '4']

// Slots tracked in --current-{slot} CSS vars. Ordered longest-first so regex
// alternation picks the most specific match (e.g. text-muted before text).
// The `current-{slot}-…` rule (rules/variables.ts) and the paint rule below derive
// their accepted token set from this list — adding a new slot only needs an edit here.
export const CURRENT_SLOTS = [
  'text-muted',
  'icon-muted',
  'text-hover',
  'bg-hover',
  'border-hover',
  'text',
  'bg',
  'icon',
  'border',
  'outline',
  'caret',
  'hl',
] as const
export type TCurrentSlot = (typeof CURRENT_SLOTS)[number]
const slotAlt = CURRENT_SLOTS.join('|')
// Rule 2 also accepts `-muted`/`-hover` shorthands that resolve against the
// paint target (e.g. `text-current-muted` → -text-muted).
const sourceAlt = [...CURRENT_SLOTS, 'muted', 'hover'].map(s => `-${s}`).join('|')
export const currentSlotRe = new RegExp(`^current-(${slotAlt})-(.+)$`)
const currentPaintRe = new RegExp(
  `^(text|bg|icon|border|outline|caret|fill|shadow|ring)-current(${sourceAlt})?(\\/\\d{1,3})?$`
)

export function getScopeCssVars(
  c: string,
  theme: Theme & TVunorTheme
): Record<string, string> | undefined {
  const col = theme.colors[c] as string | undefined
  // Only a palette colour has the shade ladder read below; any other name
  // (a shade like `primary-500`, `white`, a wind colour) is not a scope.
  if (!col || !theme.colors[`${c}-500`]) {
    return undefined
  }
  const vars: Record<string, string> = { '--scope-color': colorToRgbWithOpacity(col) }
  for (const shade of SCOPE_SHADES) {
    vars[`--scope-color-${shade}`] = colorToRgbWithOpacity(theme.colors[`${c}-${shade}`]) || ''
  }
  for (const layer of SCOPE_LAYERS) {
    vars[`--scope-light-${layer}`] =
      colorToRgbWithOpacity(theme.colors[`${c}-light-${layer}`]) || ''
    vars[`--scope-dark-${layer}`] = colorToRgbWithOpacity(theme.colors[`${c}-dark-${layer}`]) || ''
  }
  vars['--current-hl'] = colorToRgbWithOpacity(theme.colors[`${c}-500`]) || ''
  // light mode; the `scope-*` rule (rules/variables.ts) and the `.dark` preflight set the dark shade
  vars['--current-hl-text'] = HL_TEXT.light
  // Tone-axis fallbacks: layer-X / surface-X override these per-layer; values
  // here are the "no scope chosen" baseline used by preflight neutral.
  vars['--current-text-muted'] = colorToRgbWithOpacity(theme.colors[MUTED_SHADE.light] as string)
  vars['--current-icon-muted'] = colorToRgbWithOpacity(theme.colors['grey-500'] as string)
  vars['--current-text-hover'] = colorToRgbWithOpacity(theme.colors[`${c}-dark-0`]) || ''
  vars['--current-bg-hover'] = colorToRgbWithOpacity(theme.colors[`${c}-light-1`]) || ''
  vars['--current-border-hover'] = colorToRgbWithOpacity(theme.colors[`${c}-light-3`]) || ''
  return vars
}

export const paletteRules: Array<Rule<Theme & TVunorTheme>> = [
  [
    currentPaintRe,
    (match: RegExpMatchArray, { theme: _theme }: { theme: Theme & TVunorTheme }) => {
      const target = match[1] as TCssColorTarget
      let source = match[2] || `-${target}`
      // `-muted` / `-hover` (no second segment) → resolve against own target
      if (source === '-muted' || source === '-hover') {
        source = `-${target}${source}`
      }
      // accent text reads its own slot: the scope's AA shade for the mode
      if (target === 'text' && source === '-hl') {
        source = '-hl-text'
      }
      const opacityVar = getOpacityVar(target)
      const cssVar = getCssTarget(target)
      const o = match[3]
      const opacity = o ? Number(o.slice(1)) / 100 : 1
      const opacityVal = opacity === 1 ? `var(${opacityVar})` : opacity
      if (source === '-hl-text') {
        // a coloured surface can ask for a shade of its own (see `surface-*`)
        return {
          [opacityVar]: opacity,
          [cssVar]: `rgb(var(--current-hl-surface, var(--current-hl-text)) / ${opacityVal})`,
        }
      }
      if (target === 'icon') {
        // icons are painted via --current-icon — for -hl/-muted/-hover slots,
        // re-point --current-icon at the requested slot so `icon-current/N`
        // (the actual paint utility) reads from it.
        const indirect = ['-hl', '-icon-muted', '-icon-hover'].includes(source)
        return {
          [opacityVar]: opacity,
          '--current-icon': indirect ? `var(--current${source})` : undefined,
        }
      }
      if (['shadow', 'ring'].includes(target) && source === '-border') {
        return {
          [opacityVar]: opacity === 1 ? `var(--un-border-opacity)` : opacity,
          [`--un-${target}-color`]: `rgb(var(--current-border) / ${opacityVal})`,
        }
      }
      return {
        [opacityVar]: opacity,
        [cssVar]: `rgb(var(--current${source}) / ${opacityVal})`,
      }
    },
  ],
  [
    /^(bg|text|fill|stroke|border|outline|icon|caret)-scope-((?:color|dark|light|text|bg|white|black|icon)(?:-\d+)?)(\/\d{1,3})?$/,
    (match: RegExpMatchArray, { theme }: { theme: Theme & TVunorTheme }) => {
      const cssVar = getCssTarget(match[1] as TCssColorTarget)
      const opacityVar = getOpacityVar(match[1] as TCssColorTarget)
      const source = match[2]
      const o = match[3]
      const opacity = o ? Number(o.slice(1)) / 100 : 1
      const fallback = source.startsWith('color') ? `grey-${source.slice(6)}` : `grey-${source}`
      const opacityVal = opacity === 1 ? `var(${opacityVar})` : opacity
      return {
        [opacityVar]: opacity,
        [cssVar]: `rgb(var(--scope-${source}, ${theme.colors[fallback] || ''}) / ${opacityVal})`,
      }
    },
  ],
  [
    /^icon-opacity-(\d{1,3})$/,
    (match: RegExpMatchArray, { theme: _theme }: { theme: Theme & TVunorTheme }) => {
      const o = match[1]
      return {
        '--un-icon-opacity': Number(o) / 100,
      }
    },
  ],
  [
    /^icon-color$/,
    () => ({
      color: `rgb(var(--current-icon) / var(--un-icon-opacity, 1))`,
    }),
  ],
  [
    /^icon-size-(.*)$/,
    (match: RegExpMatchArray, { theme }: { theme: Theme & TVunorTheme }) => {
      const name = match[1]
      if (name.startsWith('[') && name.endsWith(']')) {
        return {
          '--icon-size': name.slice(1, -1),
        }
      }
      if (theme.spacing[name]) {
        return {
          '--icon-size': theme.spacing[name],
        }
      }
      return undefined
    },
  ],
  [
    /^icon-size$/,
    () => ({
      width: `var(--icon-size, 1em)`,
      height: `var(--icon-size, 1em)`,
    }),
  ],
]
