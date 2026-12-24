import { colorToRgbWithOpacity, getScopeCssVars, HL_TEXT, MUTED_SHADE } from './rules/palette'
import { FINGERTIP_SIZES } from './types'
import { half } from './utils/unit-by'

import type { TVunorTheme } from './theme'
import type { TVunorUnoPresetOpts } from './types'
import type { Preflight } from 'unocss'
import type { Theme } from 'unocss/preset-mini'

type TRootOpts = Pick<Required<TVunorUnoPresetOpts>, 'baseStyles' | 'borderOpacity' | 'fingertip'>

/**
 * `:root` theme variables always; page-level element styles only with `baseStyles`.
 * Off, `body` keeps the body level's `--font-*` variables for `text-mt-*` / `fw-$bold`.
 */
export function vunorPreflights(opts: TRootOpts): Preflight<TVunorTheme & Theme> {
  return {
    getCSS: ({ theme }) =>
      opts.baseStyles
        ? renderBaseStyles(theme, opts)
        : renderRootVars(theme, opts) + renderFontVarsCss('body', theme.fontSize.body),
  }
}

function renderBaseStyles(theme: TVunorTheme & Theme, opts: TRootOpts): string {
  return `${
    renderFontCss('body', theme.fontSize.body) +
    renderFontCss('figcaption', theme.fontSize.caption) +
    renderFontCss('h1', theme.fontSize.h1) +
    renderFontCss('h2', theme.fontSize.h2) +
    renderFontCss('h3', theme.fontSize.h3) +
    renderFontCss('h4', theme.fontSize.h4) +
    renderFontCss('h5', theme.fontSize.h5) +
    renderFontCss('h6', theme.fontSize.h6)
  }
${renderRootVars(theme, opts)}

::-webkit-scrollbar {
    width: 10px;
    height: 10px;
}

::-webkit-scrollbar-track {
    background: rgba(0,0,0,0.05);
    border-radius: 5px;
}

::-webkit-scrollbar-thumb {
    background-color: rgba(0,0,0,0.2);
    border-radius: 5px;
    border: 2px solid transparent;
    background-clip: padding-box;
}

::-webkit-scrollbar-thumb:hover {
    background-color: rgba(0,0,0,0.3);
}


.dark ::-webkit-scrollbar-track {
    background: rgba(255,255,255,0.05);
}

.dark ::-webkit-scrollbar-thumb {
    background-color: rgba(255,255,255,0.2);
}

.dark ::-webkit-scrollbar-thumb:hover {
    background-color: rgba(255,255,255,0.3);
}
`
}

function renderRootVars(theme: TVunorTheme & Theme, opts: TRootOpts): string {
  const fingertipM = opts.fingertip.m || '3em'
  const sizedFingertips = FINGERTIP_SIZES.map(
    size => `  --v-fingertip-${size}: ${opts.fingertip[size]};\n`
  ).join('')
  // the palette's grey, like the `current-border-grey-500` of `layer-*`: also for what paints
  // `--current-border` outside of a layer, such as a field
  const borderRgb = colorToRgbWithOpacity(theme.colors['grey-500'] as string)
  // `.dark`: a dark subtree takes the dark accent-text shade of the scope it is in
  // (a scope inside it sets its own: rules/variables.ts)
  return `:root {
  --un-border-opacity: ${opts.borderOpacity};
  --un-default-border-color: rgb(${borderRgb} / var(--un-border-opacity));
  --current-border: ${borderRgb};
  --scope-black: 0 0 0;
  --scope-white: 255 255 255;
  --scope-hl: var(--scope-color-500);
${sizedFingertips}  --v-fingertip: ${fingertipM};
  --v-fingertip-half: ${half(fingertipM)};
${renderDefaultScope(theme)}}
.dark {
  --current-hl-text: ${HL_TEXT.dark};
  --current-text-muted: ${colorToRgbWithOpacity(theme.colors[MUTED_SHADE.dark] as string)};
}
`
}

type TFont = TVunorTheme['fontSize'][keyof TVunorTheme['fontSize']]

function renderDefaultScope(theme: TVunorTheme & Theme): string {
  const vars = getScopeCssVars('neutral', theme)
  if (!vars) {
    return ''
  }
  return `${Object.entries(vars)
    .map(([k, v]) => `  ${k}: ${v};`)
    .join('\n')}\n`
}

function renderFontCss(selector: string, font: TFont): string {
  return `${selector} { font-size: ${font[0]}; ${Object.entries(font[1])
    .map(e => `${e[0]}: ${e[1]};`)
    .join(' ')} }\n`
}

/** Only a level's `--font-*` variables: a rule that styles nothing. */
function renderFontVarsCss(selector: string, font: TFont): string {
  return `${selector} { ${Object.entries(font[1])
    .filter(([k]) => k.startsWith('--'))
    .map(([k, v]) => `${k}: ${v};`)
    .join(' ')} }\n`
}
