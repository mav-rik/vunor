// The rules that set the scope and `current-*` variables. Not in rules/palette.ts:
// DevTools imports that module in the browser, and these rules need unocss
// `symbols` at run time.
import { symbols } from 'unocss'

import {
  colorToRgbWithOpacity,
  currentSlotRe,
  getScopeCssVars,
  HL_TEXT,
  layerN,
  MUTED_SHADE,
} from './palette'

import type { TVunorTheme } from '../theme'
import type { TCurrentSlot } from './palette'
import type { CSSObject, Rule } from 'unocss'
import type { Theme } from 'unocss/preset-mini'

/**
 * `css` for dark mode: under a `.dark` ancestor and on a `.dark` element, for the
 * accent text (`--current-hl-text`). A selector suffix rather than a `dark:`
 * variant, so `text-current-hl` keeps working under parent variants
 * (`group-hover:`, where a nested `dark:` would land inside the group). Variants
 * on the class itself (`hover:`, `md:`, `dark:`) compose with the suffix; a
 * `dark:scope-*` or `dark:current-hl-*` override gets the suffix too, so it still
 * outweighs the light-mode class's dark part.
 */
const inDark = (css: CSSObject): CSSObject[] =>
  [':is(.dark *)', '.dark'].map(suffix => ({
    [symbols.selector]: (selector: string) => selector + suffix,
    ...css,
  }))

/**
 * As `inDark`, but only just heavier than the class itself: `.dark .layer-N` on the
 * same element still wins. `:not(_)` matches everything and weighs as much as an element.
 */
const inDarkBelowLayers = (css: CSSObject): CSSObject[] =>
  [':where(.dark *):not(_)', ':where(.dark):not(_)'].map(suffix => ({
    [symbols.selector]: (selector: string) => selector + suffix,
    ...css,
  }))

/** Accent text no longer takes the shade of a surface further out. */
const OWN_ACCENT = { '--current-hl-surface': 'initial' }

/** `--current-{slot}`; an accent (`hl`) is the accent text colour too. */
const slotCss = (slot: TCurrentSlot, value: string): CSSObject =>
  slot === 'hl'
    ? { '--current-hl': value, '--current-hl-text': value, ...OWN_ACCENT }
    : { [`--current-${slot}`]: value }

/**
 * A `current-{slot}-{source}` colour: `scope-*` and `hl` by reference, a theme
 * colour as `r g b`. `layer-light-N` / `layer-dark-N` is one mode's background of
 * `layer-N`, in the `layers.reverse*` orientation: a single leaf, so `c8-chrome`
 * pairs it with `dark:` and nests no deeper than with fixed `scope-*-N` steps.
 */
function slotValue(source: string, theme: Theme & TVunorTheme): string | undefined {
  if (source.startsWith('scope-')) {
    return `var(--${source})`
  }
  const layer = /^layer-(light|dark)-([0-4])$/.exec(source)
  if (layer) {
    const reverse = layer[1] === 'light' ? theme.reverseLightLayers : theme.reverseDarkLayers
    return `var(--scope-${layer[1]}-${layerN(Number(layer[2]), reverse)})`
  }
  if (source === 'hl') {
    return `var(--current-hl)`
  }
  const themeCol = theme.colors[source] as string | { DEFAULT?: string } | undefined
  const colStr = typeof themeCol === 'string' ? themeCol : themeCol?.DEFAULT
  if (!colStr) {
    return undefined
  }
  try {
    return colorToRgbWithOpacity(colStr)
  } catch {
    return undefined
  }
}

export const variableRules: Array<Rule<Theme & TVunorTheme>> = [
  [
    currentSlotRe,
    (match: RegExpMatchArray, { theme }: { theme: Theme & TVunorTheme }) => {
      const slot = match[1] as TCurrentSlot
      const value = slotValue(match[2], theme)
      if (!value) {
        return undefined
      }
      // An explicit accent is the accent text in dark mode too: at the weight of a
      // scope's dark accent (`.scope-x:is(.dark *)`), so order decides, as in light mode.
      return slot === 'hl'
        ? [slotCss(slot, value), ...inDark({ '--current-hl-text': value, ...OWN_ACCENT })]
        : slotCss(slot, value)
    },
  ],
  [
    /^scope-(.*)$/,
    (match: RegExpMatchArray, { theme }: { theme: Theme & TVunorTheme }) => {
      const vars = getScopeCssVars(match[1], theme)
      const muted = theme.colors[MUTED_SHADE.dark] as string
      return (
        vars && [
          { ...vars, ...OWN_ACCENT },
          ...inDark({ '--current-hl-text': HL_TEXT.dark }),
          ...inDarkBelowLayers({ '--current-text-muted': colorToRgbWithOpacity(muted) }),
        ]
      )
    },
  ],
]
