import { presetVunorVue } from '@vunor/vue/preset'
import { defineShortcuts, presetVunor, vunorShortcuts } from 'vunor/theme'

import type { Postprocessor, Preflight, UserConfig } from 'unocss'
import type { TVunorPaletteOptions, TVunorTheme } from 'vunor/theme'

/** The options of `presetVunor()` that the home page changes. */
export interface ThemeOptions {
  palette?: TVunorPaletteOptions
  spacingFactor?: number
  baseRadius?: string
  fingertip?: { m?: string }
}

export const SCOPES = ['primary', 'secondary', 'good', 'warn', 'error', 'neutral', 'grey'] as const
export type Scope = (typeof SCOPES)[number]
export const SHADES = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900] as const

/** The palette for the CSS of the site itself: `--c-primary-600` and so on. */
const siteColors: Preflight<TVunorTheme> = {
  getCSS: ({ theme }) => {
    const colors = theme.colors as Record<string, string>
    const steps = [...SHADES, ...[0, 1, 2, 3, 4].flatMap(n => [`light-${n}`, `dark-${n}`])]
    const vars = SCOPES.flatMap(s => steps.map(n => `--c-${s}-${n}:${colors[`${s}-${n}`]};`))
    const radius = (theme.borderRadius as Record<string, string>).base
    return `:root{${vars.join('')}--c-radius:${radius}}`
  },
}

/** The example on the home page: a class for every main button, added by name. */
export const buttonOverride = defineShortcuts({
  'c8-filled': { '': 'rounded-full uppercase' },
})

/** Inside `.sun` the dark styles stand aside: the home page shows light next to dark. */
const alwaysLight: Postprocessor = util => {
  if (util.selector.startsWith('.dark ')) {
    const [, element, pseudo] = /^(.*?)(::[\w-]+)?$/.exec(util.selector)!
    util.selector = `${element}:where(:not(.sun, .sun *))${pseudo ?? ''}`
  }
}

/**
 * What compiles the Vunor classes of this site: at build time with the defaults,
 * and in the browser with the options a visitor picks on the home page.
 */
export function vunorConfig(options: ThemeOptions = {}): UserConfig<TVunorTheme> {
  return {
    // VitePress brings the styles of the page itself
    presets: [presetVunor({ ...options, baseStyles: false }), presetVunorVue()],
    shortcuts: [
      vunorShortcuts(),
      { 'c8-filled-changed': vunorShortcuts(buttonOverride)['c8-filled'] },
    ],
    postprocess: [alwaysLight],
    preflights: [siteColors],
    // VitePress uses these names for its own classes
    blocklist: ['container'],
  }
}
