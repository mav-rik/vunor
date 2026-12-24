import { createGenerator } from 'unocss'
import { describe, expect, it } from 'vitest'

import { randomTheme, READY } from '../.vitepress/theme/builder/looks'
import { CONTROLS, read } from '../.vitepress/theme/builder/schema'
import {
  clean,
  fromHash,
  fromJson,
  fromOptions,
  limits,
  toCode,
  toHash,
  toJson,
  toOptions,
} from '../.vitepress/theme/builder/theme'
import { contrast } from '../.vitepress/theme/home/live/contrast'
import { vunorConfig } from '../.vitepress/vunor/config'

import type { Values } from '../.vitepress/theme/builder/schema'
import type { TVunorPresetOptions } from 'vunor/theme'

/** Classes that read every option at least once. */
const CLASSES =
  'scope-primary scope-secondary scope-grey layer-0 layer-4 surface-100 c8-filled c8-chrome border ' +
  'gap-$xs p-$l rounded-base rounded-r3 h-fingertip h-fingertip-xl card-h3 card-dense bg-primary ' +
  'bg-warn-300 text-h1 text-body text-overline text-mt-0 text-current-hl'

async function cssOf(options: TVunorPresetOptions) {
  const uno = await createGenerator(vunorConfig(options, 'preview'))
  const { css } = await uno.generate(CLASSES)
  // Vunor writes its options into the CSS for its own tools: the same ones in another order
  return css.replace(/__vunor_palette_options \{.*?\}/, '')
}

const hex = (color: string) => (/^#[\da-f]{6}$/i.test(color) ? color.toLowerCase() : undefined)

/** Numbers by chance, but the same ones in every run. */
function dice(seed: number) {
  let state = seed
  return () => {
    state = (state * 1_103_515_245 + 12_345) % 2 ** 31
    return state / 2 ** 31
  }
}

/** Every setting has a chance to be anywhere inside its limits. */
function anyTheme(seed: number): Values {
  const random = dice(seed)
  let values: Values = {}
  for (const control of CONTROLS.values()) {
    if (random() < 0.6) continue
    const [min, max] = limits(control, values)
    const size = Number((min + random() * (max - min)).toFixed(3))
    values[control.path] =
      control.kind === 'switch'
        ? random() < 0.5
        : control.kind === 'color'
          ? `#${Math.floor(random() * 2 ** 24)
              .toString(16)
              .padStart(6, '0')}`
          : control.kind === 'length'
            ? `${size}em`
            : Math.min(size, max)
    values = clean(values)
  }
  return values
}

/** All settings written out, the ones that follow another one, too. */
function spelledOut(values: Values): TVunorPresetOptions {
  const tree: Record<string, any> = {}
  for (const path of CONTROLS.keys()) {
    const keys = path.split('.')
    const last = keys.pop()!
    let place = tree
    for (const key of keys) {
      place[key] ??= {}
      place = place[key]
    }
    place[last] = read(path, values)
  }
  // The depth of the dark layers, which it follows, can be more than the option itself allows
  if (!('palette.layerPalette.lightDepth' in values)) delete tree.palette.layerPalette.lightDepth
  return tree
}

const THEMES: Array<[string, Values]> = [
  ...READY,
  ...[1, 2, 3, 4].map(n => [`Random ${n}`, randomTheme(dice(n))] as [string, Values]),
  ...[1, 2, 3, 4, 5, 6, 7, 8].map(n => [`Any ${n}`, anyTheme(n)] as [string, Values]),
]

describe('the theme file', () => {
  it('is empty with the defaults, and they are those of Vunor', async () => {
    expect(toJson({})).toBe('{}\n')
    expect(await cssOf(spelledOut({}))).toBe(await cssOf({}))
  })

  it.each(THEMES)('%s: file, code and link give the theme of the controls', async (_, values) => {
    const wanted = await cssOf(spelledOut(values))
    expect(await cssOf(JSON.parse(toJson(values)))).toBe(wanted)
    // eslint-disable-next-line no-new-func, typescript/no-implied-eval -- the code as somebody pastes it
    const options = new Function('presetVunor', `return ${toCode(values)}`)((o = {}) => o)
    expect(await cssOf(options)).toBe(wanted)

    expect(fromJson(toJson(values), hex)).toEqual({ values, problems: [] })
    expect(fromHash(toHash(values), hex)).toEqual({ values, problems: [] })
  })

  it('holds only what differs from the defaults', () => {
    const values = clean({
      'spacingFactor': 1.618,
      'baseRadius': '0.618em',
      'palette.colors.primary.color': '#c2185b',
      'palette.colors.warn.color': '#ff8800',
      'palette.colors.warn.vivid.dark': 0.3,
      // The same as what it follows
      'palette.mainPalette.luminance.light': 0.97,
    })
    expect(toOptions(values)).toEqual({
      palette: {
        colors: { primary: '#c2185b', warn: { color: '#ff8800', vivid: { dark: 0.3 } } },
      },
    })
  })
})

describe('the controls', () => {
  it('cannot leave the limits of Vunor, at either end of any of them', async () => {
    for (const control of CONTROLS.values()) {
      if (control.kind === 'switch' || control.kind === 'color') continue
      for (const end of limits(control, {})) {
        const value = control.kind === 'length' ? `${end}em` : end
        const result = await cssOf(toOptions(clean({ [control.path]: value })))
        expect(result, control.path).not.toMatch(/NaN|undefined|Infinity/)
      }
    }
  }, 30_000)

  it('bring the depth of the light layers along when the light page gets darker', async () => {
    const before = clean({ 'palette.layerPalette.lightDepth': 0.105 })
    expect(before['palette.layerPalette.lightDepth']).toBe(0.105)
    const after = clean({ ...before, 'palette.layerPalette.lightEnd': 0.975 })
    expect(toOptions(after).palette?.layerPalette?.lightDepth ?? 0.08).toBe(0.08)
    await expect(cssOf(toOptions(after))).resolves.toBeTruthy()
  })
})

describe('a random theme', () => {
  it('has readable buttons and accents in every colour', async () => {
    for (let seed = 0; seed < 150; seed++) {
      const uno = await createGenerator(vunorConfig(toOptions(randomTheme(dice(seed))), 'preview'))
      const colors = uno.config.theme.colors as Record<string, string>
      for (const scope of ['primary', 'secondary', 'neutral', 'good', 'warn', 'error', 'grey']) {
        const pairs = [
          ['#ffffff', colors[`${scope}-600`]],
          [colors[`${scope}-700`], colors['neutral-light-4']],
          [colors[`${scope}-300`], colors['neutral-dark-4']],
        ]
        for (const [a, b] of pairs) expect(contrast(a, b), `${seed} ${scope}`).toBeGreaterThan(4.5)
      }
    }
  }, 30_000)
})

describe('a file from somewhere else', () => {
  const faults = (options: unknown) => fromOptions(options, hex).problems

  it('keeps what fits and says what does not', () => {
    const { values, problems } = fromOptions(
      {
        spacingFactor: '1.5',
        baseRadius: '12px',
        radius: 4,
        fingertip: { m: 3, xl: '5rem' },
        borderOpacity: 7,
        layers: 'reverse',
        animation: { durations: {} },
        palette: { colors: { primary: '#C2185B', brand: '#ffffff', warn: 'nice' } },
      },
      hex
    )
    expect(values).toEqual({
      'baseRadius': '12px',
      'fingertip.xl': '5rem',
      'palette.colors.primary.color': '#c2185b',
    })
    expect(problems).toHaveLength(8)
    expect(problems.join('\n')).toMatchInlineSnapshot(`
      "radius: Vunor has no such option. A theme takes palette, layers, spacingFactor, baseRadius, fingertip, cardSpacingFactor, borderOpacity, actualFontHeightFactor, actualFontHeightTopBottomRatio, typography.
      layers: must be an object with reverseLight, reverseDark, not "reverse".
      animation: this page has no control for it. Write it in uno.config.ts.
      palette.colors.brand: Vunor has no such option. "palette.colors" takes primary, secondary, good, warn, error, neutral, grey.
      palette.colors.warn: "nice" is not a CSS colour without transparency.
      spacingFactor: must be a number from 1 to 2.5, not "1.5".
      fingertip.m: must be a length in em, rem or px, such as "3em", not 3.
      borderOpacity: must be from 0 to 1, not 7."
    `)
  })

  it('may not break the limits, whatever the order in the file', () => {
    expect(faults({ palette: { layerPalette: { lightDepth: 0.1, lightEnd: 0.98 } } })).toEqual([
      'palette.layerPalette.lightDepth: must be from 0 to 0.085, not 0.1.',
    ])
    expect(faults({ palette: { layerPalette: { lightEnd: 0.9 } } })).toEqual([
      'palette.layerPalette.lightEnd: must be from 0.975 to 1, not 0.9.',
    ])
  })

  it('can be broken altogether', () => {
    expect(fromJson('{ "spacingFactor": ', hex).problems[0]).toMatch(/^This is not valid JSON\./)
    expect(faults([1])).toEqual(['A theme is an object: { … }, not [1].'])
    expect(faults(null)).toHaveLength(1)
    expect(fromHash('#theme=%%%', hex)?.problems).toHaveLength(1)
    expect(fromHash('#buttons', hex)).toBeUndefined()
    expect(fromJson('{"__proto__": {"a": 1}, "constructor": 1}', hex).problems).toHaveLength(2)
  })
})
