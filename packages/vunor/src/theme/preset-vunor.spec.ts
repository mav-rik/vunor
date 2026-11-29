import { color } from '@prostojs/palitra'
import { createGenerator } from 'unocss'
import { beforeAll, describe, expect, it } from 'vitest'

import { vunorShortcuts } from '../theme'
import { presetVunor } from './preset-vunor'
import { defineShortcuts } from './utils/define-sc'
import { whenEnabled } from './utils/disabled'
import { whenHover, whenHoverIdle } from './utils/hover'
import { toUnoShortcut } from './utils/shortcut-obj'

import type { TVunorTheme } from './theme'
import type { TVunorUnoPresetOpts } from './types'
import type { StringifiedUtil } from 'unocss'

// Drives a real UnoCSS generator wired like uno.config.ts and asserts on the
// compiled output: every bug guarded below looked correct in the theme and
// shortcut objects and only went wrong once UnoCSS had compiled them.

type TParsedToken = Array<StringifiedUtil<TVunorTheme>>

function generator(opts?: TVunorUnoPresetOpts, custom?: Record<string, string>) {
  return createGenerator({ presets: [presetVunor(opts)], shortcuts: [vunorShortcuts(custom)] })
}

/** Compiles a single class name (shortcuts and variants resolved). */
async function parse(
  token: string,
  opts?: TVunorUnoPresetOpts,
  custom?: Record<string, string>
): Promise<TParsedToken> {
  const uno = await generator(opts, custom)
  const utils = await uno.parseToken(token)
  if (!utils) {
    throw new Error(`"${token}" compiled to nothing`)
  }
  return utils
}

function parseBody(body: string): Record<string, string> {
  const out: Record<string, string> = {}
  for (const decl of body.split(';')) {
    const colon = decl.indexOf(':')
    if (colon > 0) {
      out[decl.slice(0, colon).trim()] = decl.slice(colon + 1).trim()
    }
  }
  return out
}

/** Effective declarations for one selector — later declarations win, as in the browser. */
function declarations(utils: TParsedToken, selector: string): Record<string, string> {
  const out: Record<string, string> = {}
  for (const util of utils) {
    if (util[1] === selector) {
      Object.assign(out, parseBody(util[2] || ''))
    }
  }
  return out
}

/**
 * Every selector that declares `prop`, in source order. Asserting only the
 * selector you expect to win misses a competing rule on a different selector
 * that out-specifies it — which is exactly how a broken `rb-row` fix passed.
 */
function selectorsSetting(utils: TParsedToken, prop: string): string[] {
  const out: string[] = []
  for (const util of utils) {
    const selector = util[1]
    if (selector && prop in parseBody(util[2] || '') && !out.includes(selector)) {
      out.push(selector)
    }
  }
  return out
}

// Geometry the modifier applies to itself, plus what it says to its label/icon
// children. Both helpers run against the literal-class selector AND the alias
// selector, so the child-facing variables are covered on both paths.
function expectSquare(utils: TParsedToken, selector: string) {
  expect(declarations(utils, selector)).toMatchObject({
    'width': 'var(--v-fingertip)',
    'height': 'var(--v-fingertip)',
    'padding-left': '0',
    'padding-right': '0',
    '--btn-label-display': 'none',
    '--btn-icon-fs': '1.5em',
    '--btn-icon-pull': '0',
  })
}

function expectRound(utils: TParsedToken, selector: string) {
  expect(declarations(utils, selector)).toMatchObject({
    'border-radius': 'var(--v-fingertip-half)',
    'padding-left': 'var(--v-fingertip-half)',
    'padding-right': 'var(--v-fingertip-half)',
    '--btn-icon-pull': '-0.5em',
  })
}

describe('presetVunor typography', () => {
  // `font` and `css` carry no geometry, so nothing in the numeric pipeline
  // forces them into the output — only buildFontTheme's tuple does.
  it('emits font-family and custom css declarations for a typography level', async () => {
    const utils = await parse('text-h1', {
      typography: {
        // defu deep-merges with defaultTypography, so h1 keeps its numeric fields
        h1: {
          font: 'Brand Sans, serif',
          css: { 'text-transform': 'uppercase', 'font-style': 'italic' },
        },
      },
    })
    expect(declarations(utils, '.text-h1')).toMatchObject({
      'font-family': 'Brand Sans, serif',
      'text-transform': 'uppercase',
      'font-style': 'italic',
      // the extra fields must not displace the computed geometry
      'letter-spacing': '-0.025em',
    })
  })

  it('lets an explicit css font-family override the font shorthand', async () => {
    const utils = await parse('text-h2', {
      typography: {
        h2: { font: 'Brand Sans', css: { 'font-family': 'Override Serif' } },
      },
    })
    expect(declarations(utils, '.text-h2')['font-family']).toBe('Override Serif')
  })
})

describe('btn modifier geometry', () => {
  // The component path: both names as literal classes on one element, which is
  // what the `[&.btn-*]:` variants inside `btn` compile to.
  it('applies modifier geometry to the combined .btn.btn-* selectors', async () => {
    const utils = await parse('btn')
    expectSquare(utils, '.btn.btn-square')
    expectRound(utils, '.btn.btn-round')
    // plain .btn keeps its own horizontal padding
    expect(declarations(utils, '.btn')['padding-left']).toBe('1em')
  })

  // A consumer aliasing both names into one shortcut compiles to a single
  // `.x-*-btn` selector, so the `[&.btn-*]:` variants never match it. Without
  // a body of its own the modifier is dropped as an unmatched utility and the
  // alias silently renders as a plain `btn`.
  it('applies square geometry to a consumer alias shortcut', async () => {
    const utils = await parse('x-square-btn', undefined, { 'x-square-btn': 'btn btn-square' })
    expectSquare(utils, '.x-square-btn')
  })

  it('applies round geometry to a consumer alias shortcut', async () => {
    const utils = await parse('x-round-btn', undefined, { 'x-round-btn': 'btn btn-round' })
    expectRound(utils, '.x-round-btn')
  })

  // What a modifier says to its label/icon children travels as an inherited
  // custom property instead of a `group-[.btn-*]/btn:` descendant rule, so the
  // signal survives both the alias (no literal `.btn-square` for a descendant
  // selector to key on) and a hand-rolled button with no `group/btn`.
  it('reads the modifier variables from the label and icon shortcuts', async () => {
    expect(declarations(await parse('btn-label'), '.btn-label')).toMatchObject({
      // `revert` — an unset variable leaves the element on its UA display
      display: 'var(--btn-label-display,revert)',
    })
    expect(declarations(await parse('btn-icon'), '.btn-icon')).toMatchObject({
      'font-size': 'var(--btn-icon-fs,1.25em)',
    })
    expect(declarations(await parse('btn-icon-left'), '.btn-icon-left')).toMatchObject({
      'margin-left': 'var(--btn-icon-pull,0)',
    })
    expect(declarations(await parse('btn-icon-right'), '.btn-icon-right')).toMatchObject({
      'margin-right': 'var(--btn-icon-pull,0)',
    })
  })

  // An element wearing both modifiers must resolve square. The two bodies carry
  // equal specificity, so without this compound selector the outcome would rest
  // on the order UnoCSS happens to emit them in.
  it('resolves round+square to the square values by specificity', async () => {
    expect(declarations(await parse('btn'), '.btn.btn-round.btn-square')).toMatchObject({
      'padding-left': '0',
      '--btn-icon-pull': '0',
    })
  })
})

describe('i8 wrapper signalling', () => {
  // The i8 markers tell the input, label wrapper, hint row and underline how to
  // pad and whether to show. That signal used to be a `group-[.i8-filled]/i8:`
  // descendant rule keyed on the wrapper's literal class name, so it was lost
  // whenever a consumer aliased the names into one shortcut of their own.
  it('sets the child-facing variables on a consumer alias shortcut', async () => {
    const utils = await parse('x-input', undefined, { 'x-input': 'i8 i8-filled' })
    expect(declarations(utils, '.x-input')).toMatchObject({
      '--i8-pl': '1em',
      '--i8-pr': '1em',
      '--i8-hint-px': '1em',
      '--i8-underline-display': 'none',
    })
  })

  it('reads the variables from the child shortcuts', async () => {
    expect(
      declarations(await parse('i8-input'), '.i8-input:not([data-has-prepend=true])')
    ).toMatchObject({ 'padding-left': 'var(--i8-pl,0)' })
    expect(
      declarations(await parse('i8-input'), '.i8-input:not([data-has-append=true])')
    ).toMatchObject({ 'padding-right': 'var(--i8-pr,0)' })
    expect(declarations(await parse('i8-hint-wrapper'), '.i8-hint-wrapper')).toMatchObject({
      'padding-left': 'var(--i8-hint-px,0)',
    })
    expect(declarations(await parse('i8-underline'), '.i8-underline')).toMatchObject({
      display: 'var(--i8-underline-display,revert)',
    })
  })

  // The box (background, border, radius) deliberately stays on the
  // `[&.i8-*]:` variants and is NOT in the marker bodies: <VuInput> puts the
  // marker on an outer wrapper that has no `.i8` and encloses the hint row, so
  // a marker body carrying the box would paint a box around input AND hint.
  it('keeps the box off a bare marker so the outer wrapper stays unpainted', async () => {
    const utils = await parse('i8')
    expect(declarations(utils, '.i8.i8-filled')['border-radius']).toBeDefined()
    expect(declarations(utils, '.i8-filled')['border-radius']).toBeUndefined()
  })

  // Positional overrides need `segmented` AND `i8-round` on one element, which
  // no single body can express — they stay on the wrapper, where the higher
  // specificity (0,4,0) beats the marker's own (0,1,0) regardless of order.
  it('lets the segmented override win over the plain round padding', async () => {
    const utils = await parse('i8')
    expect(declarations(utils, '.i8.segmented.i8-round:not(:first-child)')).toMatchObject({
      '--i8-pl': '1em',
    })
  })
})

describe('rb-root direction', () => {
  // `rb-row` was read only by `rb-root`'s `[&.rb-row]:` / `not-[.rb-row]:`
  // rules. Under an alias the `:not()` MATCHED — and at (0,2,0) it outranked the
  // alias's own (0,1,0) — so a row group came out as a column: actively wrong,
  // not merely unstyled. Asserting the winning selector alone is not enough
  // here, because the rule that caused the bug lived on a DIFFERENT selector;
  // this pins that no other selector sets flex-direction at all.
  it('resolves an aliased rb-row to a wrapping row', async () => {
    const utils = await parse('x-row', undefined, { 'x-row': 'rb-root rb-row' })
    expect(declarations(utils, '.x-row')).toMatchObject({
      'flex-direction': 'var(--rb-dir,column)',
      '--rb-dir': 'row',
      'flex-wrap': 'wrap',
    })
    expect(selectorsSetting(utils, 'flex-direction')).toEqual(['.x-row'])
  })

  it('leaves a plain rb-root as a column', async () => {
    const utils = await parse('rb-root')
    expect(declarations(utils, '.rb-root')['flex-direction']).toBe('var(--rb-dir,column)')
    expect(declarations(utils, '.rb-root')['--rb-dir']).toBeUndefined()
    expect(selectorsSetting(utils, 'flex-direction')).toEqual(['.rb-root'])
  })
})

describe('card heading typography', () => {
  // `card-{level}` projects the level's prop bag into `--card-heading-*` field
  // by field, so anything it does not name never reaches `text-card-header`.
  // A level's `font` is forwarded; arbitrary `css` cannot be (no fixed keys).
  it('forwards a level font through to text-card-header', async () => {
    const opts = { typography: { h3: { font: 'Display Serif' } } }
    expect(declarations(await parse('card-h3', opts), '.card-h3')).toMatchObject({
      '--card-heading-font': 'Display Serif',
    })
    expect(declarations(await parse('text-card-header', opts), '.text-card-header')).toMatchObject({
      'font-family': 'var(--card-heading-font, inherit)',
    })
  })

  it('falls back to inherit for a level with no font', async () => {
    expect(declarations(await parse('card-h3'), '.card-h3')).toMatchObject({
      '--card-heading-font': 'inherit',
    })
  })
})

describe('important variant of a shortcut', () => {
  it('!card writes the dense spacing important once', async () => {
    const utils = await parse('!card')
    expect(declarations(utils, '.\\!card[data-dense=true]')).toEqual({
      '--card-spacing': 'var(--card-spacing-dense) !important',
    })
  })

  it('leaves plain card as it was: only the dense spacing is important', async () => {
    const utils = await parse('card')
    expect(declarations(utils, '.card[data-dense=true]')).toEqual({
      '--card-spacing': 'var(--card-spacing-dense) !important',
    })
    expect(utils.filter(util => util[2]?.includes('!important')).map(util => util[1])).toEqual([
      '.card[data-dense=true]',
    ])
  })

  it("an app's own shortcut with an important utility writes it once too", async () => {
    const utils = await parse('!pad', undefined, { pad: 'p-2!' })
    expect(utils.map(util => util[2]).join('')).not.toMatch(/!important\s*!important/i)
    expect(utils.map(util => util[2]).join('')).toContain('!important')
  })

  it('no vunor shortcut repeats it, as !name or name!', async () => {
    const names = Object.keys(vunorShortcuts())
    const css = await generateCss(
      names.flatMap(name => [`!${name}`, `${name}!`]),
      undefined,
      false
    )
    expect(css).toContain('!important')
    expect(css).not.toMatch(/!important\s*!important/)
  })
})

// One definition of "disabled" (src/theme/utils/disabled.ts) behind both the
// gate on interaction states and the disabled paint. Spelled out here rather
// than imported, so the tests pin the compiled selector.
const DISABLED = ':disabled,[disabled],[aria-disabled=true],[data-disabled]'
const WHEN_ENABLED = `:not(${DISABLED})`
const WHEN_DISABLED = `:is(${DISABLED})`
const WHEN_DISABLED_DEFAULT = `:where(${DISABLED})`
const C8_VARIANTS = ['c8-filled', 'c8-flat', 'c8-outlined', 'c8-light', 'c8-chrome']

describe('disabled gate', () => {
  // The c8 gate used to be `not-([disabled]):`, which compiles to
  // `:not(disabled)` — a type selector that matches every element — so no
  // disabled element was ever excluded.
  const INTERACTION = /:hover|:active|\[data-highlighted\]|\[data-active\]/

  /** Selectors the token compiles to that pass `keep`. */
  async function selectors(token: string, keep: (selector: string) => boolean) {
    const utils = await parse(token)
    return utils.map(util => util[1] ?? '').filter(selector => keep(selector))
  }

  async function expectInteractionGated(token: string, minRules: number) {
    const interaction = await selectors(token, s => INTERACTION.test(s))
    expect(interaction.length).toBeGreaterThanOrEqual(minRules)
    for (const selector of interaction) {
      expect(selector).toContain(WHEN_ENABLED)
    }
  }

  // hover, [data-highlighted], :active, [data-active]
  it.each(C8_VARIANTS)('%s gates every hover and press rule on not-disabled', async token => {
    await expectInteractionGated(token, 4)
  })

  // An aria-disabled element stays focusable and the wash is c8's only focus
  // indicator, so :focus-visible must keep painting it.
  it.each(C8_VARIANTS)('%s leaves :focus-visible ungated', async token => {
    const focus = await selectors(token, s => s.includes(':focus-visible'))
    expect(focus.length).toBeGreaterThan(0)
    for (const selector of focus) {
      expect(selector).not.toContain(WHEN_ENABLED)
    }
  })

  it('keeps the selected state painted on a disabled element', async () => {
    const selected = await selectors('c8-flat', s => s.includes('[aria-selected=true]'))
    expect(selected.length).toBeGreaterThan(0)
    for (const selector of selected) {
      expect(selector).not.toContain(WHEN_ENABLED)
    }
  })

  it.each(['menu-item', 'i8-bare', 'calendar-cell', 'slider-thumb', 'rb-item', 'checkbox'])(
    '%s gates its hover and press rules the same way',
    async token => {
      await expectInteractionGated(token, 1)
    }
  )

  // disabled-soft's side of the same list is covered by the literal-class block below
  it('paints btn on the shared selector list', async () => {
    const btn = await parse('btn')
    expect(declarations(btn, `.btn${WHEN_DISABLED_DEFAULT}`)).toEqual({ opacity: '0.8' })
    expect(declarations(btn, `.btn${WHEN_DISABLED}`)).toEqual({ cursor: 'not-allowed' })
  })
})

// btn's opacity-80 sits under `:where()` (0,1,0), so any explicit disabled
// opacity (0,2,0) replaces it whatever order UnoCSS emits the rules in. The
// order is what an alias cannot promise: both bodies land on the alias class.
describe('btn disabled opacity is a default', () => {
  it('only opacity rule on btn is the zero-specificity one', async () => {
    const btn = await parse('btn')
    const disabled = selectorsSetting(btn, 'opacity').filter(s => !s.includes('loading'))
    expect(disabled).toEqual([`.btn${WHEN_DISABLED_DEFAULT}`])
  })

  it.each([
    ['btn disabled-soft', '0.4'],
    ['disabled-soft btn', '0.4'],
    ['btn disabled:opacity-50', '0.5'],
    ['btn btn-square c8-flat disabled-soft', '0.4'],
  ])("alias 'x': '%s' outranks btn's default", async (body, opacity) => {
    const utils = await parse('x', undefined, { x: body })
    expect(declarations(utils, `.x${WHEN_DISABLED_DEFAULT}`)).toEqual({ opacity: '0.8' })
    const explicit = selectorsSetting(utils, 'opacity').filter(
      s => s !== `.x${WHEN_DISABLED_DEFAULT}` && !s.includes('loading')
    )
    expect(explicit).toHaveLength(1)
    const [selector = ''] = explicit
    // `:is(…)` or `:disabled` on top of the class: 0,2,0 against the default's 0,1,0
    expect(selector).toMatch(/^\.x(:is\(|:disabled$)/)
    expect(declarations(utils, selector).opacity).toBe(opacity)
  })
})

describe('disabled-soft as a literal class', () => {
  // `-` is a variant separator, so without the preset's literal variant the
  // token reads as `disabled-` + `soft` and compiles to nothing.
  const PAINT = { opacity: '0.4', cursor: 'not-allowed' }

  it('compiles the bare class', async () => {
    const utils = await parse('disabled-soft')
    expect(declarations(utils, `.disabled-soft${WHEN_DISABLED}`)).toMatchObject(PAINT)
  })

  it('compiles behind leading variants', async () => {
    const utils = await parse('md:disabled-soft')
    expect(declarations(utils, `.md\\:disabled-soft${WHEN_DISABLED}`)).toMatchObject(PAINT)
  })

  it('still expands inside a consumer shortcut', async () => {
    const utils = await parse('x-row', undefined, { 'x-row': 'flex disabled-soft' })
    expect(declarations(utils, `.x-row${WHEN_DISABLED}`)).toMatchObject(PAINT)
  })

  it('carries consumer overrides of disabled-soft', async () => {
    const utils = await parse('disabled-soft', undefined, { 'disabled-soft': 'underline' })
    expect(declarations(utils, '.disabled-soft')['text-decoration-line']).toBe('underline')
  })

  it.each([
    ['disabled:opacity-50', '.disabled\\:opacity-50:disabled'],
    ['disabled-opacity-50', '.disabled-opacity-50:disabled'],
    ['disabled-bg-red-500', '.disabled-bg-red-500:disabled'],
  ])('leaves %s to the disabled variant', async (token, selector) => {
    const utils = await parse(token)
    expect(utils.map(util => util[1])).toEqual([selector])
  })

  it('stands aside when vunorShortcuts() is not registered', async () => {
    const uno = await createGenerator({ presets: [presetVunor()] })
    expect(await uno.parseToken('disabled-soft')).toBeUndefined()
  })
})

async function generateCss(
  classes: string[],
  opts?: TVunorUnoPresetOpts,
  preflights = true
): Promise<string> {
  const uno = await generator(opts)
  const result = await uno.generate(classes, { preflights })
  return result.css
}

/** Selectors of top-level rules, e.g. `body`, `:root`, `.dark ::-webkit-scrollbar`. */
function ruleSelectors(css: string): string[] {
  return [...css.matchAll(/(?:^|[}\n])\s*([^{}\n]+?)\s*\{/g)].map(m => m[1].trim())
}

/** Declarations of the top-level rule `selector { … }` in generated CSS. */
function declarationsOf(css: string, selector: string): Record<string, string> {
  const at = css.indexOf(`\n${selector} {`)
  expect(at, `${selector} rule`).toBeGreaterThanOrEqual(0)
  const start = css.indexOf('{', at) + 1
  return parseBody(css.slice(start, css.indexOf('}', start)))
}

// `baseStyles: false` drops vunor's page-level element styles (body/heading
// fonts, scrollbars) for apps that bring their own, and keeps everything a
// class reads: the `:root` theme variables and, on `body`, the body font
// variables that font-aware utilities (`text-mt-*`, `font-$bold`) fall back to.
describe('baseStyles option', () => {
  const ELEMENT_RULES = ['body', 'figcaption', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6']
  const SCROLLBAR = /::-webkit-scrollbar/
  const FONT_VARS = ['--font-bold', '--font-size', '--font-corrected', '--font-bc', '--font-tc']
  const TYPOGRAPHY: TVunorUnoPresetOpts['typography'] = {
    body: { font: 'Inter', css: { 'font-feature-settings': '"tnum"' } },
    h2: { font: 'Serif Display' },
  }
  let on: string
  let off: string
  beforeAll(async () => {
    on = await generateCss([])
    off = await generateCss([], { baseStyles: false })
  })

  it('emits the page-level element styles by default', async () => {
    const selectors = ruleSelectors(on)
    expect(selectors).toEqual(expect.arrayContaining([...ELEMENT_RULES, ':root']))
    expect(selectors.filter(s => SCROLLBAR.test(s))).toHaveLength(7)
    expect(await generateCss([], { baseStyles: true })).toBe(on)
  })

  it('baseStyles: false keeps only the variable blocks: :root as is, body font variables', () => {
    // no element rule, no scrollbar: what is left is the variable blocks
    // (unocss's own, `:root`, `body`) and the palette-options sentinel
    expect(ruleSelectors(off)).toEqual([
      '*,::before,::after',
      '::backdrop',
      ':root',
      'body',
      '__vunor_palette_options',
    ])
    expect(declarationsOf(off, ':root')).toEqual(declarationsOf(on, ':root'))
    expect(declarationsOf(off, ':root')).toHaveProperty('--scope-color-500')
    // `body` is the default body rule minus everything that is not a variable
    const bodyOn = declarationsOf(on, 'body')
    for (const prop of ['font-size', 'font-weight', 'line-height', 'letter-spacing']) {
      expect(bodyOn).toHaveProperty(prop)
    }
    const bodyVars = Object.entries(bodyOn).filter(([k]) => k.startsWith('--'))
    expect(declarationsOf(off, 'body')).toEqual(Object.fromEntries(bodyVars))
    expect(bodyVars.map(([k]) => k).toSorted()).toEqual(FONT_VARS.toSorted())
  })

  it("baseStyles: false also drops a level's font and css from the element rules", async () => {
    const withFonts = await generateCss([], { typography: TYPOGRAPHY })
    expect(declarationsOf(withFonts, 'body')).toMatchObject({
      'font-family': 'Inter',
      'font-feature-settings': '"tnum"',
    })
    expect(declarationsOf(withFonts, 'h2')).toMatchObject({ 'font-family': 'Serif Display' })
    const withoutFonts = await generateCss([], { typography: TYPOGRAPHY, baseStyles: false })
    expect(withoutFonts).not.toContain('Inter')
    expect(withoutFonts).not.toContain('tnum')
    expect(withoutFonts).not.toContain('Serif Display')
  })

  it('baseStyles: false leaves shortcut and class output unchanged', async () => {
    const sample = [
      'scope-primary',
      'layer-2',
      'c8-filled',
      'btn',
      'card-h2',
      'text-h2',
      'text-body',
      'text-mt-$m',
      'font-$bold',
      'disabled-soft',
    ]
    const classesOn = await generateCss(sample, { typography: TYPOGRAPHY }, false)
    const classesOff = await generateCss(
      sample,
      { typography: TYPOGRAPHY, baseStyles: false },
      false
    )
    expect(classesOn).toContain('.btn')
    // the classes carry a level's font
    expect(classesOn).toContain('font-family:Inter')
    expect(classesOn).toContain('font-family:Serif Display')
    expect(classesOff).toBe(classesOn)
  })
})

// c8-filled paints white text on a scope-color fill. Every fill it can show
// (rest, hover, focus, press, light and dark) must reach WCAG AA (4.5:1)
// against that text for every default palette colour. In dark mode the fills
// sit close to the page, so the button's edge (an inset rim) must reach the
// non-text 3:1 against every dark layer. The shades are read from the compiled
// CSS, so a shade change in c8.ts is checked automatically.
describe('c8-filled contrast', () => {
  const PALETTE = ['primary', 'secondary', 'grey', 'neutral', 'good', 'warn', 'error']

  function luminance(css: string): number {
    const [r, g, b] = color(css)
      .rgba()
      .slice(0, 3)
      .map(v => v / 255)
      .map(v => (v <= 0.040_45 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
    return 0.2126 * r + 0.7152 * g + 0.0722 * b
  }
  function contrast(a: string, b: string): number {
    const [hi, lo] = [luminance(a), luminance(b)].toSorted((x, y) => y - x)
    return (hi + 0.05) / (lo + 0.05)
  }

  // the surfaces a dark-mode button sits on: its own scope's dark layers and
  // the page scopes it is most often placed on
  const PAGE_SCOPES = ['primary', 'grey', 'neutral']
  const DARK_LAYERS = [0, 1, 2, 3, 4]

  let shades: string[]
  let rim: string | undefined
  let utils: TParsedToken
  let colors: Record<string, string>
  beforeAll(async () => {
    const uno = await generator()
    colors = uno.config.theme.colors as Record<string, string>
    utils = ((await uno.parseToken('c8-filled')) ?? []) as TParsedToken
    const found = new Set<string>()
    for (const util of utils) {
      const bg = parseBody(util[2] || '')['--current-bg']
      const m = bg && /^var\(--scope-color-(\d+)\)$/.exec(bg)
      if (m) {
        found.add(m[1])
      }
    }
    shades = [...found].toSorted()
    const darkRing = parseBody(
      utils?.find(u => u[1]?.startsWith('.dark ') && !u[1].includes(':'))?.[2] || ''
    )['--un-ring-color']
    rim = darkRing && /--scope-color-(\d+)/.exec(darkRing)?.[1]
  })

  it('compiles to the expected rest, hover and press shades', () => {
    expect(shades).toEqual(['600', '700', '800'])
  })

  it('keeps the text white in both modes', async () => {
    expect(selectorsSetting(utils, '--current-text')).toEqual(['.c8-filled'])
    expect(declarations(utils, '.c8-filled')['--current-text']).toBe('255 255 255')
  })

  it.each(PALETTE)('%s: white text reaches 4.5:1 on every c8-filled fill', name => {
    for (const shade of shades) {
      const fill = colors[`${name}-${shade}`]
      expect(fill, `${name}-${shade}`).toBeTruthy()
      expect(contrast('#ffffff', fill), `${name}-${shade}`).toBeGreaterThanOrEqual(4.5)
    }
  })

  it('draws a 1px inset rim in dark mode only', async () => {
    expect(rim).toBe('500')
    expect(selectorsSetting(utils, '--un-ring-width')).toEqual(['.dark $$ .c8-filled'])
    expect(declarations(utils, '.c8-filled')).not.toHaveProperty('box-shadow')
  })

  it.each(PALETTE)('%s: the dark-mode rim reaches 3:1 against every dark layer', name => {
    for (const scope of new Set([name, ...PAGE_SCOPES])) {
      for (const layer of DARK_LAYERS) {
        const page = colors[`${scope}-dark-${layer}`]
        expect(
          contrast(colors[`${name}-${rim}`], page),
          `${name}-${rim} on ${scope}-dark-${layer}`
        ).toBeGreaterThanOrEqual(3)
      }
    }
  })
})

// Hover only paints on devices whose primary input can hover, so a tap on a
// touch screen does not leave a wash stuck on. Press is not gated.
describe('hover gating', () => {
  const HOVER_MEDIA = '@media(hover:hover)'
  const HOVER_IDLE = ':hover:not(:active)'

  it('puts every :hover rule of every vunor shortcut under (hover: hover)', async () => {
    const uno = await generator()
    const names = Object.keys(vunorShortcuts())
    let hoverRules = 0
    for (const name of names) {
      for (const util of (await uno.parseToken(name)) ?? []) {
        if (util[1]?.includes(':hover')) {
          hoverRules++
          expect(util[3], `${name}: ${util[1]}`).toBe(HOVER_MEDIA)
        }
      }
    }
    expect(hoverRules).toBeGreaterThan(10)
  })

  // The gated block is emitted after the plain rules, so a hover that sat
  // before `:active` now comes after it. Standing aside while pressed keeps
  // the press paint winning on a mouse.
  it.each([...C8_VARIANTS, 'calendar-cell'])(
    '%s: hover stands aside while pressed; press stays ungated',
    async token => {
      const utils = await parse(token)
      const hover = utils.filter(u => u[1]?.includes(':hover'))
      expect(hover.length).toBeGreaterThan(0)
      for (const util of hover) {
        expect(util[1]).toContain(HOVER_IDLE)
      }
      const press = utils.filter(u => u[1]?.includes(':active') && !u[1].includes(':hover'))
      expect(press.length).toBeGreaterThan(0)
      for (const util of press) {
        expect(util[3]).toBeUndefined()
      }
    }
  )

  it('keeps the c8 hover paint for hover-capable devices', async () => {
    const utils = await parse('c8-flat')
    const hover = utils.find(u => u[1] === `.c8-flat${HOVER_IDLE}${WHEN_ENABLED}`)
    expect(hover?.[3]).toBe(HOVER_MEDIA)
    expect(parseBody(hover?.[2] || '')).toMatchObject({ '--un-bg-opacity': '0.1' })
  })

  // The documented override path merges into vunor's own rule, so the
  // consumer's paint lands later in the same declaration block and wins.
  it('lets a consumer override of the c8 hover win', async () => {
    const utils = await parse('c8-filled', undefined, {
      'c8-filled': toUnoShortcut({
        [whenEnabled]: { [whenHoverIdle]: 'current-bg-scope-color-900' },
      }),
    })
    const hover = utils.filter(u => u[1] === `.c8-filled${HOVER_IDLE}${WHEN_ENABLED}`)
    expect(hover.map(u => u[3])).toEqual([HOVER_MEDIA])
    expect(declarations(hover, hover[0][1] as string)['--current-bg']).toBe(
      'var(--scope-color-900)'
    )
  })

  it('gates a consumer shortcut through the exported prefixes', async () => {
    const utils = await parse('my-row', undefined, {
      'my-row': toUnoShortcut({ '': 'p-2', [whenHover]: 'bg-red-500' }),
    } as Record<string, string>)
    const hover = utils.find(u => u[1] === '.my-row:hover')
    expect(hover?.[3]).toBe(HOVER_MEDIA)
  })
})

describe('press', () => {
  // Reka UI and vunor use data-active for "current" (selected tab, pressed
  // toggle, open popover trigger): a press scale there would stay on, so only
  // `:active` may carry the scale.
  it('scales an enabled element while pressed, with no media gate', async () => {
    const utils = await parse('press')
    expect(declarations(utils, '.press')).toEqual({ '-webkit-tap-highlight-color': 'transparent' })
    const util = utils.find(u => u[1] === `.press:active${WHEN_ENABLED}`)
    expect(util?.[3]).toBeUndefined()
    expect(parseBody(util?.[2] || '')).toEqual({ scale: 'var(--press-scale,0.97)' })
    expect(selectorsSetting(utils, 'scale')).toEqual([`.press:active${WHEN_ENABLED}`])
  })
})

// Breakpoints are ordinary variant prefixes, so a `'md:'` key in a shortcut
// object compiles to a min-width media block, nested keys included.
describe('breakpoint keys in shortcut objects', () => {
  it('compiles md: keys to the md media query', async () => {
    const utils = await parse('my-panel', undefined, {
      'my-panel': toUnoShortcut({
        '': 'flex-col p-$s',
        'md:': { '': 'flex-row p-$m', 'dark:': 'bg-black' },
      }),
    } as Record<string, string>)
    const md = utils.filter(u => u[3] === '@media (min-width: 768px)')
    // the nested dark: key lands in the same media block
    expect(md.map(u => u[1])).toHaveLength(2)
    expect(md.some(u => u[1]?.startsWith('.dark '))).toBe(true)
    expect(declarations(md, '.my-panel')).toMatchObject({ 'flex-direction': 'row' })
    const base = utils.filter(u => !u[3])
    expect(declarations(base, '.my-panel')).toMatchObject({ 'flex-direction': 'column' })
  })
})

// `scope-<name>` is a scope only for a palette colour (one with a shade ladder).
// Any other `scope-…` string the extractor picks up, in markup or a comment,
// is not a class of ours: it compiles to nothing instead of failing the build.
describe('scope-<name>', () => {
  const PALETTE = ['primary', 'secondary', 'grey', 'neutral', 'good', 'warn', 'error']
  const NOT_SCOPES = [
    'scope-primary-500',
    'scope-error-100',
    'scope-primary-dark-0',
    'scope-white',
    'scope-black',
    'scope-dark',
    'scope-light',
    'scope-red',
    'scope-transparent',
    'scope-current',
    'scope-brand',
  ]

  async function generateWithBrand(source: string): Promise<string> {
    // a custom palette name gets layer colours but no shade ladder
    const colors: Record<string, string> = { brand: '#7c3aed' }
    const uno = await createGenerator({ presets: [presetVunor({ palette: { colors } })] })
    const result = await uno.generate(source, { preflights: false })
    return result.css
  }

  it.each(PALETTE)('scope-%s sets the scope variables', async name => {
    const utils = await parse(`scope-${name}`)
    const vars = declarations(utils, `.scope-${name}`)
    for (const v of [
      '--scope-color',
      '--scope-color-50',
      '--scope-color-500',
      '--scope-color-900',
    ]) {
      expect(vars[v], v).toMatch(/^\d+ \d+ \d+$/)
    }
    expect(vars['--scope-light-0']).toMatch(/^\d+ \d+ \d+$/)
    expect(vars['--scope-dark-4']).toMatch(/^\d+ \d+ \d+$/)
  })

  it.each(NOT_SCOPES)('%s compiles to nothing', async token => {
    const css = await generateWithBrand(token)
    expect(css).not.toContain(`.${token}`)
  })
})

describe('borderOpacity option', () => {
  it('defaults the :root border opacity to 0.25', async () => {
    const css = await generateCss([])
    expect(declarationsOf(css, ':root')).toMatchObject({
      '--un-border-opacity': '0.25',
      '--un-default-border-color': 'rgb(150 150 150 / var(--un-border-opacity))',
    })
  })

  it('sets the :root border opacity, with and without base styles', async () => {
    for (const baseStyles of [true, false]) {
      const css = await generateCss([], { borderOpacity: 0.4, baseStyles })
      expect(declarationsOf(css, ':root')['--un-border-opacity'], `baseStyles: ${baseStyles}`).toBe(
        '0.4'
      )
    }
  })
})

// The documented way to bring back the c8-filled shades of vunor 0.4.1 and
// earlier: three appended entries, no replaceShortcut. Guards the docs snippet.
describe('restoring the pre-0.4.2 c8-filled shades', () => {
  const OLD_LADDER = defineShortcuts({
    'c8-filled': { '': 'current-bg-scope-color-500' },
    'c8-filled-hover': { '': 'current-bg-scope-color-600', 'dark:': 'current-bg-scope-color-400' },
    'c8-filled-active': {
      '': 'current-bg-scope-color-700',
      'dark:': 'current-bg-scope-color-300',
    },
  })
  // selector classes: dark mode, the hover-like states, the press states
  const DARK = /^\.dark /
  const HOVER = /:hover|\[data-highlighted\]|:focus-visible/
  const PRESS = /^(?!.*:hover).*(?::active|\[data-active\])/

  /** The effective `--current-bg` of every selector `pick` accepts. */
  function shades(utils: TParsedToken, pick: (selector: string) => boolean): Set<string> {
    return new Set(
      utils
        .map(u => u[1])
        .filter((s): s is string => !!s && pick(s))
        .map(s => declarations(utils, s)['--current-bg'])
        .filter(Boolean)
    )
  }

  it('rests on 500, hovers on 600 / 400 and presses on 700 / 300', async () => {
    const uno = await createGenerator({
      presets: [presetVunor()],
      shortcuts: [vunorShortcuts(OLD_LADDER)],
    })
    const utils = ((await uno.parseToken('c8-filled')) ?? []) as TParsedToken
    expect(declarations(utils, '.c8-filled')['--current-bg']).toBe('var(--scope-color-500)')
    expect(shades(utils, s => HOVER.test(s) && !DARK.test(s))).toEqual(
      new Set(['var(--scope-color-600)'])
    )
    expect(shades(utils, s => HOVER.test(s) && DARK.test(s))).toEqual(
      new Set(['var(--scope-color-400)'])
    )
    expect(shades(utils, s => PRESS.test(s) && !DARK.test(s))).toEqual(
      new Set(['var(--scope-color-700)'])
    )
    expect(shades(utils, s => PRESS.test(s) && DARK.test(s))).toEqual(
      new Set(['var(--scope-color-300)'])
    )
  })

  it("drops the dark-mode rim with an appended 'dark:' ring-0", async () => {
    const utils = await parse('c8-filled', undefined, {
      'c8-filled': toUnoShortcut({ 'dark:': 'ring-0' }),
    })
    expect(declarations(utils, '.dark $$ .c8-filled')['--un-ring-width']).toBe('0px')
  })
})
