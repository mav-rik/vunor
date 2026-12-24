import { presetVunorVue } from '@vunor/vue/preset'
import { defineShortcuts, presetVunor, vunorShortcuts } from 'vunor/theme'

import type { Postprocessor, Preflight, UserConfig } from 'unocss'
import type { TVunorTheme } from 'vunor/theme'

/** The options of `presetVunor()`. */
export type ThemeOptions = NonNullable<Parameters<typeof presetVunor>[0]>

export const SCOPES = ['primary', 'secondary', 'good', 'warn', 'error', 'neutral', 'grey'] as const
export type Scope = (typeof SCOPES)[number]
export const SHADES = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900] as const

/** The palette for the CSS of the site itself: `--c-primary-600` and so on. */
function siteColors(theme: TVunorTheme): string {
  const colors = theme.colors as Record<string, string>
  const steps = [...SHADES, ...[0, 1, 2, 3, 4].flatMap(n => [`light-${n}`, `dark-${n}`])]
  const vars = SCOPES.flatMap(s => steps.map(n => `--c-${s}-${n}:${colors[`${s}-${n}`]};`))
  return `${vars.join('')}--c-radius:${(theme.borderRadius as Record<string, string>).base}`
}

/**
 * Where a theme goes. On the home page the whole page wears it. In the theme builder
 * only the preview does: the controls stay readable, whatever theme somebody makes.
 */
export type Place = 'page' | 'preview'

const placed: Record<Place, Preflight<TVunorTheme>> = {
  page: { getCSS: ({ theme }) => `:root{${siteColors(theme)}}` },
  preview: {
    getCSS: ({ theme }) => {
      // What Vunor gives to `body`, for the preview and the popups that open from it
      const [size, rest] = theme.fontSize.body as unknown as [string, Record<string, string>]
      const text = Object.entries(rest).map(([key, value]) => `${key}:${value};`)
      const popups = 'body>:not(#app,.VPLocalSearchBox)'
      return (
        `.preview{${siteColors(theme)}}` +
        `.preview,${popups}{font-size:calc(16px*${Number.parseFloat(size)});${text.join('')}}`
      )
    },
  },
}

/** The example on the home page: a class for every main button, added by name. */
export const buttonOverride = defineShortcuts({
  'c8-filled': { '': 'rounded-full uppercase' },
})

/** Inside `.sun` the dark styles stand aside, to show light next to dark. */
const alwaysLight: Postprocessor = util => {
  const { selector } = util
  if (selector.startsWith('.dark ') || selector.includes(':is(.dark *)')) {
    const [, element, pseudo] = /^(.*?)(::[\w-]+)?$/.exec(selector)!
    util.selector = `${element}:where(:not(.sun, .sun *))${pseudo ?? ''}`
  }
}

/**
 * What compiles the Vunor classes of this site: at build time with the defaults,
 * and in the browser with the options a visitor picks.
 */
export function vunorConfig(
  options: ThemeOptions = {},
  place: Place = 'page'
): UserConfig<TVunorTheme> {
  return {
    // VitePress brings the styles of the page itself
    presets: [presetVunor({ ...options, baseStyles: false }), presetVunorVue()],
    shortcuts: [
      vunorShortcuts(),
      { 'c8-filled-changed': vunorShortcuts(buttonOverride)['c8-filled'] },
    ],
    postprocess: [alwaysLight],
    preflights: [placed[place]],
    // VitePress uses these names for its own classes
    blocklist: ['container'],
  }
}
