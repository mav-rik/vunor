import { defu } from 'defu'
import { presetWind, toArray } from 'unocss'

import { componentClasses } from './generated/component-classes'
import { getPaletteShortcuts } from './palitra'
import { vunorPreflights } from './preflights'
import { rules } from './rules'
import { themeFactory } from './theme'
import { defaultTypography } from './typography'
import { round } from './utils/round'

import type { TVunorPaletteOptions } from './palitra'
import type { TVunorTheme } from './theme'
import type { TVunorUnoPresetOpts } from './types'
import type {
  Extractor,
  Postprocessor,
  Preset,
  PresetFactory,
  StaticShortcut,
  Variant,
} from 'unocss'
import type { Theme } from 'unocss/preset-mini'

function createVunorExtractor(): Extractor {
  return {
    name: 'vunor-component-classes',
    order: -1,
    extract({ code }) {
      const matched = new Set<string>()

      // Match direct imports: import X from 'vunor/Button'
      for (const [, name] of code.matchAll(/['"]vunor\/(\w+)['"]/g)) {
        if (componentClasses[name]) {
          for (const cls of componentClasses[name]) {
            matched.add(cls)
          }
        }
      }

      // Match template tags: <VuButton, <VuInput, etc.
      for (const [, name] of code.matchAll(/<Vu(\w+)/g)) {
        if (componentClasses[name]) {
          for (const cls of componentClasses[name]) {
            matched.add(cls)
          }
        }
      }

      if (matched.size > 0) {
        return matched
      }
    },
  }
}

function k(n: number, base = 1) {
  return base * Math.sqrt(1.618) ** n
}

const defaultOptions: Required<TVunorUnoPresetOpts> = {
  spacingFactor: 1.618,
  actualFontHeightFactor: 1,
  actualFontHeightTopBottomRatio: 0.52,
  cardSpacingFactor: {
    regular: 1,
    dense: 0.6,
  },
  typography: defaultTypography,
  layers: {
    reverseDark: false,
    reverseLight: false,
  },
  fingertip: {
    xs: `${round(k(-2, 3), 3)}em`,
    s: `${round(k(-1, 3), 3)}em`,
    m: '3em',
    l: `3.5em`,
    xl: `4em`,
  },
  baseRadius: `${round(1 / 1.618, 3)}em`,
  borderOpacity: 0.25,
  baseStyles: true,
  animation: {
    durations: {
      'slide-down-and-fade': '.15s',
      'slide-left-and-fade': '.15s',
      'slide-up-and-fade': '.15s',
      'slide-right-and-fade': '.15s',
      'dialog-overlay-in': '.15s',
      'dialog-in': '.15s',
      'dialog-overlay-out': '.15s',
      'dialog-out': '.15s',
      'easy-zoom-in': '.15s',
      'blinking': '1s',
      'progress-bar': '4s',
      'hide': '0.1s',
      'slide-in': '0.15s',
      'swipe-out': '0.15s',
    },
    keyframes: {
      // dialog start
      'dialog-overlay-in': `{from {opacity:0;}to{opacity: 1;}}`,
      'dialog-overlay-out': `{from {opacity: 1;}to{opacity:0;}}`,
      'dialog-in': `{from {opacity: 0;transform: translateX(-50%) translateY(-47%) scale(0.9);}to{opacity:1;transform:translateX(-50%) translateY(-50%) scale(1);}}`,
      'dialog-out': `{from {opacity:1;transform:translateX(-50%) translateY(-50%) scale(1);} to {opacity: 0;transform: translateX(-50%) translateY(-47%) scale(0.9);}}`,
      // dialog end
      'progress-bar': `{
        0% {background-position: -100% 0;}
        50% {background-position: 200% 0;}
        100% {background-position: 200% 0;}
      }`,
      // toasts
      'hide': `{from { opacity: 1 } to { opacity: 0 }}`,
      'slide-in': `{
        from { transform: translateX(var(--toast-out-x)) }
        to { transform: translateX(0) }
      }`,
      'swipe-out': `{
        from { transform: translateX(var(--reka-toast-swipe-end-x)) }
        to { transform: translateX(var(--toast-out-x)) }
      }`,
      //
      'easy-zoom-in': `{from {opacity: 0;transform: scale(0.8);}to{opacity:1;transform: scale(1);}}`,
      // blinking used in Date Input dd.mm.yyyy
      'blinking': `{
        0% { text-decoration: underline; }
        100% { text-decoration: none; }
      }`,
      // loading indicator
      'loading-dashoffset': `{
        from {
          stroke-dashoffset: 0;
        }
        to {
          stroke-dashoffset: -76;
        }
      }`,
      // checkbox appear animation
      'cb-appear': `{
        from {
          clip-path: polygon(0 0, 0 0, 0 100%, 0 100%);
        }
        to {
          clip-path: polygon(0 0, 100% 0, 100% 100%, 0 100%);
        }
      }`,
    },
  },
}

// `disabled-soft` as a literal class. UnoCSS matches variants before it looks
// up shortcuts, and `-` is a variant separator, so on its own the token reads
// as the `disabled-` variant plus a `soft` utility and emits nothing. (Inside
// a shortcut body it already worked: shortcut expansion tries the name first.)
//
// This variant runs before every other one and claims only a token that is
// exactly `disabled-soft` once any leading variants are stripped (`md:`,
// `dark:`, `!`…). It swaps in a private name whose shortcut points back at
// `disabled-soft`, which then expands through the consumer's shortcuts, so
// overrides passed to `vunorShortcuts()` still apply. The selector is built from
// the raw token, so the class stays `.disabled-soft`. `disabled:…` and
// `disabled-<utility>` never equal `disabled-soft` and are left to the
// `disabled` variant as before. Without a `disabled-soft` shortcut registered
// (no `vunorShortcuts()`) it stands aside, so nothing changes there either.
const DISABLED_SOFT = 'disabled-soft'
const DISABLED_SOFT_LITERAL = '__vunor-disabled-soft'
const disabledSoftLiteral: Variant<TVunorTheme> = {
  name: 'vunor:disabled-soft-literal',
  order: -1000,
  match: (matcher, { generator }) =>
    matcher === DISABLED_SOFT && generator.config.shortcuts.some(sc => sc[0] === DISABLED_SOFT)
      ? { matcher: DISABLED_SOFT_LITERAL }
      : undefined,
}

// One `!important` per declaration. UnoCSS's `!` variant appends ` !important`
// to every entry of a shortcut body without looking first, so an entry the body
// already marks important (`card-dense!` in `card`) gets it twice: invalid CSS
// that lightningcss rejects. A postprocessor covers every shortcut, vunor's and
// the consumer's.
// Anchored on the literal `!`, so it stays linear on long values; any spacing
// or case between the repeats.
const REPEATED_IMPORTANT = /!important(?:\s*!important)+\s*$/i
const singleImportant: Postprocessor = util => {
  for (const entry of util.entries) {
    if (typeof entry[1] === 'string' && entry[1].includes('!')) {
      entry[1] = entry[1].replace(REPEATED_IMPORTANT, '!important')
    }
  }
}

export const presetVunor: PresetFactory<
  TVunorTheme,
  TVunorUnoPresetOpts & { palette?: TVunorPaletteOptions }
> = (_opts?: TVunorUnoPresetOpts): Preset<Theme & TVunorTheme> => {
  const opts: Required<TVunorUnoPresetOpts> = defu(_opts, defaultOptions)
  const wind = getFixedWind()
  if (!wind.preflights) {
    wind.preflights = []
  }
  wind.preflights.push(vunorPreflights(opts.baseStyles, opts.borderOpacity))
  if (!wind.rules) {
    wind.rules = []
  }
  wind.rules.push(...rules)
  const paletteShortcuts = getPaletteShortcuts() as StaticShortcut[]
  const theme = themeFactory(opts)
  const paletteOptsBase64 = Buffer.from(
    JSON.stringify({ ...theme.paletteOpts, surfaces: undefined })
  ).toString('base64')
  const paletteOptsCss = `__vunor_palette_options {background-image: url("data:image/gif;base64,${paletteOptsBase64}")}`
  wind.preflights.push({ getCSS: () => paletteOptsCss })
  return {
    ...wind,
    name: 'vunor',
    theme: defu(theme.theme, wind.theme) as TVunorTheme,
    variants: [disabledSoftLiteral, ...(wind.variants ?? [])],
    postprocess: [...toArray(wind.postprocess), singleImportant],
    shortcuts: [...paletteShortcuts, [DISABLED_SOFT_LITERAL, DISABLED_SOFT]],
    extractors: [createVunorExtractor()],
    layers: {
      preflights: 0,
      shortcuts: 1,
      default: 2,
      utilities: 3,
    },
  }
}

function getFixedWind() {
  const wind = presetWind() as unknown as Preset<TVunorTheme>
  wind.rules?.forEach(r => {
    if (
      r[0] instanceof RegExp &&
      (r[0].source.startsWith('^m-') ||
        r[0].source.startsWith('^ma?') ||
        r[0].source.startsWith('^p-?') ||
        r[0].source.startsWith('^pa?'))
    ) {
      r[2] = r[2] || {}
      r[2].layer = 'utilities'
    }
  })
  return wind
}
