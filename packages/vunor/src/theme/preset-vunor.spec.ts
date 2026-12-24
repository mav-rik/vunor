import { color } from '@prostojs/palitra'
import { Window } from 'happy-dom'
import { createGenerator, toEscapedSelector } from 'unocss'
import { beforeAll, describe, expect, it } from 'vitest'

import { vunorShortcuts } from '../theme'
import { generatePalette, LAYER_TARGETS } from './palitra'
import { presetVunor } from './preset-vunor'
import { colorToRgbWithOpacity } from './rules/palette'
import { defineShortcuts } from './utils/define-sc'
import { whenEnabled } from './utils/disabled'
import { whenHover, whenHoverIdle } from './utils/hover'
import { replaceShortcut, toUnoShortcut } from './utils/shortcut-obj'

import type { TVunorPaletteOptions } from './palitra'
import type { TVunorTheme } from './theme'
import type { TVunorUnoPresetOpts } from './types'
import type { StringifiedUtil, UnoGenerator } from 'unocss'

// Drives a real UnoCSS generator wired like uno.config.ts and asserts on the
// compiled output: every bug guarded below looked correct in the theme and
// shortcut objects and only went wrong once UnoCSS had compiled them.

type TParsedToken = Array<StringifiedUtil<TVunorTheme>>
type TOpts = TVunorUnoPresetOpts & { palette?: TVunorPaletteOptions }

const generators = new Map<string, ReturnType<typeof createGenerator<TVunorTheme>>>()

/** One generator per options set: the tests only read from it. */
function generator(opts?: TOpts, custom?: Record<string, string>) {
  const key = JSON.stringify([opts, custom])
  let uno = generators.get(key)
  if (!uno) {
    uno = createGenerator({ presets: [presetVunor(opts)], shortcuts: [vunorShortcuts(custom)] })
    generators.set(key, uno)
  }
  return uno
}

/** Compiles a single class name (shortcuts and variants resolved). */
async function parse(
  token: string,
  opts?: TOpts,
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
  opts?: TOpts,
  preflights = true,
  custom?: Record<string, string>
): Promise<string> {
  const uno = await generator(opts, custom)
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
// variables that font-aware utilities (`text-mt-*`, `fw-$bold`) fall back to.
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
    // (unocss's own, `:root`, `.dark`, `body`) and the palette-options sentinel
    expect(ruleSelectors(off)).toEqual([
      '*,::before,::after',
      '::backdrop',
      ':root',
      '.dark',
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
      'fw-$bold',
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
const PALETTE = ['primary', 'secondary', 'grey', 'neutral', 'good', 'warn', 'error']
const LAYERS = [0, 1, 2, 3, 4]
/** The warm page-scope seed of the documented "paper" example. */
const PAPER_SEED = '#c8a060'
/** The documented warm off-white "paper" page; `layerPalette` overrides its settings. */
const paper = (layerPalette?: TVunorPaletteOptions['layerPalette']): TOpts => ({
  palette: {
    colors: { neutral: PAPER_SEED },
    layerPalette: { desaturate: 0.7, lightEnd: 0.985, ...layerPalette },
  },
})
/** Only `layerPalette.lightEnd` set. */
const endAt = (lightEnd: number): TOpts => ({ palette: { layerPalette: { lightEnd } } })
/** OKLab chroma: 0 for a grey. */
const chroma = (c: string) => Math.hypot(...color(c).oklab().slice(1, 3))
/** `layers` orientations: `layer-N` (and what follows it) counts from the other end when reversed. */
const ORIENTATIONS: Array<[string, TOpts]> = [
  ['default', {}],
  ['reverseDark', { layers: { reverseDark: true } }],
  ['reverseLight', { layers: { reverseLight: true } }],
]

/** WCAG relative luminance. */
function luminance(css: string): number {
  const [r, g, b] = color(css)
    .rgba()
    .slice(0, 3)
    .map(v => v / 255)
    .map(v => (v <= 0.040_45 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

/** WCAG contrast ratio. */
function contrast(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].toSorted((x, y) => y - x)
  return (hi + 0.05) / (lo + 0.05)
}

/** The palette colours (`primary-500`, `neutral-dark-0`, …) these preset options resolve to. */
async function themeColors(opts?: TOpts): Promise<Record<string, string>> {
  const uno = await generator(opts)
  return uno.config.theme.colors as Record<string, string>
}

/**
 * A dark-mode selector: `.dark $$ .x` (the `dark:` variant), `.x.dark` (`[&.dark]:`) or
 * `.x:is(.dark *)` (the suffix the variable rules use).
 */
const isDark = (selector: string) => /\.dark\b/.test(selector)

/** The effective value of `prop` on every selector `pick` accepts. */
function valuesOf(
  utils: TParsedToken,
  prop: string,
  pick: (selector: string) => boolean
): Set<string> {
  return new Set(
    utils
      .map(u => u[1])
      .filter((s): s is string => !!s && pick(s))
      .map(s => declarations(utils, s)[prop])
      .filter(Boolean)
  )
}

describe('c8-filled contrast', () => {
  // the surfaces a dark-mode button sits on: its own scope's dark layers and
  // the page scopes it is most often placed on
  const PAGE_SCOPES = ['primary', 'grey', 'neutral']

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
      for (const layer of LAYERS) {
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
    expect(parseBody(hover?.[2] || '')).toMatchObject({ '--un-bg-opacity': '0.09' })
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

// `class="c8-flat c8-flat-selected"` must look exactly like `class="c8-flat"
// aria-pressed="true"`, at rest, pressed and disabled (shortcuts/c8.ts says why
// that takes a compound). `app-icon-btn` has a dark paint of its own and sorts
// before `c8-*`, so its `[aria-pressed=true]` rule pulls the merged selected
// rule ahead, while `tool-btn` joins the base's merged rule: without the
// compound the base's dark rule came last and a selected item lost its scope
// colour in dark mode. In light mode the base's rule comes first whatever the
// names (its utilities have the lower rule index), so those cases only guard.

// A browser applies a rule through the most specific of its selectors that
// match; happy-dom takes the first one that matches. In the merged selected
// rule that is `.c8-flat-selected`, ahead of `.c8-flat.c8\-flat-selected`, so
// each selector gets a rule of its own, in the same place. UnoCSS writes each
// selector of a merged rule on its own line.
const oneSelectorPerRule = (css: string) =>
  css.replace(/([^{}]+)\{([^{}]*)\}/g, (_, selectors: string, body: string) =>
    selectors
      .split(',\n')
      .map(selector => `${selector}{${body}}`)
      .join('\n')
  )

describe('a stacked state class looks like its attribute', () => {
  const APP = {
    'app-icon-btn': 'c8-flat dark:opacity-90',
    'app-chip': 'c8-chrome dark:opacity-90',
    'tool-btn': 'c8-flat btn',
    'tool-chip': 'c8-chrome btn',
  }
  const PROPS = [
    '--current-bg',
    '--current-text',
    '--current-icon',
    '--un-bg-opacity',
    '--un-text-opacity',
    '--un-icon-opacity',
  ]
  const CONTEXTS = { 'at rest': '', 'pressed': 'data-active', 'disabled': 'aria-disabled="true"' }

  /** What a browser resolves for PROPS on the stacked class, the attribute and the bare base. */
  async function look(base: string, state: string, attrs: string, dark: boolean) {
    const classes = ['scope-primary', base, state, ...Object.keys(APP)]
    const css = await generateCss(classes, undefined, false, APP)
    const window = new Window()
    const { document } = window
    document.head.innerHTML = `<style>${oneSelectorPerRule(css)}</style>`
    document.body.innerHTML = `<div class="scope-primary${dark ? ' dark' : ''}">
      <button class="${base} ${state}" ${attrs}></button>
      <button class="${base}" aria-pressed="true" ${attrs}></button>
      <button class="${base}" ${attrs}></button>
    </div>`
    const [stacked, attribute, bare] = [...document.querySelectorAll('button')].map(button => {
      const style = window.getComputedStyle(button)
      return Object.fromEntries(PROPS.map(prop => [prop, style.getPropertyValue(prop)]))
    })
    await window.happyDOM.close()
    return { stacked, attribute, bare }
  }

  const cases = [
    ['c8-flat', 'c8-flat-selected'],
    ['tool-btn', 'c8-flat-selected'],
    ['c8-chrome', 'c8-chrome-selected'],
    ['tool-chip', 'c8-chrome-selected'],
  ].flatMap(([base, state]) =>
    Object.entries(CONTEXTS).flatMap(([context, attrs]) =>
      ['light', 'dark'].map(mode => ({ base, state, context, attrs, mode }))
    )
  )

  it.each(cases)(
    '$base $state, $context, $mode mode',
    async ({ base, state, context, attrs, mode }) => {
      const { stacked, attribute, bare } = await look(base, state, attrs, mode === 'dark')
      // the selected look shows, also on a disabled element; a press still paints the background
      expect(attribute).not.toEqual(bare)
      if (context === 'pressed') {
        expect(attribute['--current-bg']).toBe(bare['--current-bg'])
        expect(attribute['--un-bg-opacity']).toBe(bare['--un-bg-opacity'])
      }
      expect(stacked).toEqual(attribute)
    }
  )

  // The compound names the state class, so an app's override of the class
  // reaches the stacked element as it reaches the attribute.
  it('carries an override of the state class to the stacked class', async () => {
    const utils = await parse('c8-flat', undefined, {
      'c8-flat-selected': 'dark:current-text-scope-color-300',
    })
    for (const selector of [
      '.dark $$ .c8-flat[aria-pressed=true]',
      '.dark $$ .c8-flat.c8\\-flat-selected',
    ]) {
      expect(declarations(utils, selector)['--current-text'], selector).toBe(
        'var(--scope-color-300)'
      )
    }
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
    expect(declarationsOf(css, ':root')['--un-border-opacity']).toBe('0.25')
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

  const shades = (utils: TParsedToken, pick: (selector: string) => boolean) =>
    valuesOf(utils, '--current-bg', pick)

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

// The sized fingertips read runtime variables that `:root` sets from the
// `fingertip` option, so an app can raise every one of them in one CSS rule
// (a coarse-pointer query, say) the way `--v-fingertip` already raises `h-fingertip`.
describe('sized fingertips', () => {
  // the preset defaults, the literal sizes of 0.4.x
  const DEFAULTS = { xs: '1.854em', s: '2.358em', m: '3em', l: '3.5em', xl: '4em' }

  it.each([
    ['h-fingertip-s', { height: 'var(--v-fingertip-s)' }],
    ['min-h-fingertip-m', { 'min-height': 'var(--v-fingertip-m)' }],
    ['size-fingertip-xs', { width: 'var(--v-fingertip-xs)', height: 'var(--v-fingertip-xs)' }],
    ['w-fingertip-xl', { width: 'var(--v-fingertip-xl)' }],
    ['lh-fingertip-l', { 'line-height': 'var(--v-fingertip-l)' }],
  ])('%s reads its variable', async (token, expected) => {
    expect(declarations(await parse(token), `.${token}`)).toEqual(expected)
  })

  it(':root defaults each variable to its preset size, so nothing changes by default', async () => {
    const root = declarationsOf(await generateCss([]), ':root')
    for (const [size, value] of Object.entries(DEFAULTS)) {
      expect(root[`--v-fingertip-${size}`], size).toBe(value)
    }
    expect(root).toMatchObject({ '--v-fingertip': '3em', '--v-fingertip-half': '1.5em' })
  })

  it('takes the defaults from the fingertip option', async () => {
    const css = await generateCss([], { fingertip: { s: '2em', m: '2.75em' } })
    expect(declarationsOf(css, ':root')).toMatchObject({
      '--v-fingertip-xs': DEFAULTS.xs,
      '--v-fingertip-s': '2em',
      '--v-fingertip-m': '2.75em',
      '--v-fingertip': '2.75em',
      '--v-fingertip-half': '1.375em',
    })
  })

  // the docs suggest sizes like this; the half must not come out as `NaN`
  it('halves a size that is not a literal with calc()', async () => {
    const css = await generateCss([], { fingertip: { m: 'max(3em, 44px)' } })
    expect(declarationsOf(css, ':root')).toMatchObject({
      '--v-fingertip-m': 'max(3em, 44px)',
      '--v-fingertip': 'max(3em, 44px)',
      '--v-fingertip-half': 'calc(max(3em, 44px) / 2)',
    })
  })

  it('fingertip-<size> makes the variable the active size, half included', async () => {
    expect(declarations(await parse('fingertip-s'), '.fingertip-s')).toEqual({
      '--v-fingertip': 'var(--v-fingertip-s)',
      '--v-fingertip-half': 'calc(var(--v-fingertip-s) / 2)',
    })
    expect(declarations(await parse('fingertip-[44px]'), '.fingertip-\\[44px\\]')).toEqual({
      '--v-fingertip': '44px',
      '--v-fingertip-half': '22px',
    })
  })
})

// `text-current-hl` is accent text (links, the focused input label), so it must
// reach WCAG AA (4.5:1) on the layers in both modes. 500 does not for a strong
// brand colour, so a scope sets `--current-hl-text` to its 700 for light mode and
// its 300 for dark mode, and `text-current-hl` paints that variable.
describe('text-current-hl', () => {
  /** A coloured surface may bring a shade of its own; otherwise it is the scope's. */
  const HL = 'var(--current-hl-surface, var(--current-hl-text))'
  const BRAND = { palette: { colors: { primary: '#471aec' } } }
  const PAGE_SCOPES = ['neutral', 'grey']

  it('paints the variable in one rule, with no dark-mode selector of its own', async () => {
    const utils = await parse('text-current-hl')
    expect(utils.map(u => u[1])).toEqual(['.text-current-hl'])
    expect(declarations(utils, '.text-current-hl')).toEqual({
      '--un-text-opacity': '1',
      'color': `rgb(${HL} / var(--un-text-opacity))`,
    })
    expect(declarations(await parse('text-current-hl/50'), '.text-current-hl\\/50').color).toBe(
      `rgb(${HL} / 0.5)`
    )
  })

  // A `dark:` inside the paint would land inside the group
  // (`.group:hover .dark .x`) and never match: the mode lives in the variable.
  it('keeps working under a parent variant: the focused input label', async () => {
    const label = await parse('i8-label')
    const focused = label.filter(u =>
      /focus-within|data-active=true/.test((u[1] ?? '').replace(/:not\(.*?\)/, ''))
    )
    expect(focused.length).toBeGreaterThan(0)
    for (const util of focused) {
      expect(util[1]).not.toMatch(/\.dark\b/)
      expect(parseBody(util[2] || '').color).toBe(`rgb(${HL} / var(--un-text-opacity))`)
    }
  })

  it.each(PALETTE)('scope-%s sets its 700 for light and its 300 for dark mode', async name => {
    const utils = await parse(`scope-${name}`)
    const hlText = (selector: string) => declarations(utils, selector)['--current-hl-text']
    expect(hlText(`.scope-${name}`)).toBe('var(--scope-color-700)')
    expect(hlText(`.scope-${name}:is(.dark *)`)).toBe('var(--scope-color-300)')
    expect(hlText(`.scope-${name}.dark`)).toBe('var(--scope-color-300)')
  })

  it('defaults on :root to the page scope; a .dark element takes the dark shade of its scope', async () => {
    const css = await generateCss([])
    const colors = await themeColors()
    expect(declarationsOf(css, ':root')['--current-hl-text']).toBe('var(--scope-color-700)')
    expect(declarationsOf(css, '.dark')).toEqual({
      '--current-hl-text': 'var(--scope-color-300)',
      '--current-text-muted': colorToRgbWithOpacity(colors['grey-400']),
    })
  })

  it('paints a current-hl-* accent as given', async () => {
    const colors = await themeColors()
    const error500 = colorToRgbWithOpacity(colors['error-500'])
    expect(declarations(await parse('current-hl-error-500'), '.current-hl-error-500')).toEqual({
      '--current-hl': error500,
      '--current-hl-text': error500,
      '--current-hl-surface': 'initial',
    })
  })

  // Every rule that sets `--current-hl-text` on an element with `classes`, in CSS
  // order, keyed by its mode suffix (`''` light, `:is(.dark *)` / `.dark` dark).
  // The candidates are one class plus a suffix each, so for a suffix the last
  // one wins, as in the browser.
  async function accentTextWinners(classes: string[], custom?: Record<string, string>) {
    const uno = await generator(undefined, custom)
    const { css } = await uno.generate(classes, { preflights: false })
    const winners: Record<string, string> = {}
    const rules = css.replaceAll(/\/\*[^*]*\*\//g, '')
    for (const [, selectors, body] of rules.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
      const value = parseBody(body)['--current-hl-text']
      for (const selector of selectors.split(',').map(sel => sel.trim())) {
        const cls = classes.find(c => selector.startsWith(`.${c}`))
        if (value && cls && /^(|:is\(\.dark \*\)|\.dark)$/.test(selector.slice(cls.length + 1))) {
          winners[selector.slice(cls.length + 1)] = `${cls}: ${value}`
        }
      }
    }
    return winners
  }

  // A consumer input shortcut that pins its scope, with an explicit accent on the
  // same element: in dark mode the scope's `:is(.dark *)` weighed more than the
  // accent, so the accent text went back to the scope's 300.
  it('an explicit accent wins over a scope in a shortcut, in both modes', async () => {
    const colors = await themeColors()
    const error = `current-hl-error-500: ${colorToRgbWithOpacity(colors['error-500'])}`
    const custom = { 'x-input': 'scope-primary i8-bare' }
    expect(await accentTextWinners(['x-input', 'current-hl-error-500'], custom)).toEqual({
      '': error,
      ':is(.dark *)': error,
      '.dark': error,
    })
  })

  it('a scope class on the same element wins over the accent in both modes, as in light mode before', async () => {
    expect(await accentTextWinners(['scope-primary', 'current-hl-error-500'])).toEqual({
      '': 'scope-primary: var(--scope-color-700)',
      ':is(.dark *)': 'scope-primary: var(--scope-color-300)',
      '.dark': 'scope-primary: var(--scope-color-300)',
    })
  })

  // `layerPalette.lightEnd` stops at 0.975 so this holds at its lowest value too
  it.each([
    ['the default palette', undefined],
    ['a strong brand colour (#471aec)', BRAND],
    ['the lowest lightEnd (0.975)', endAt(0.975)],
    ['a warm paper page at the lowest lightEnd', paper({ lightEnd: 0.975 })],
    ['the deepest lightDepth', { palette: { layerPalette: { lightDepth: 0.105 } } }],
    [
      'the documented deeper dark layers',
      { palette: { layerPalette: { luminance: { light: 0.36 }, lightDepth: 0.08 } } },
    ],
    ['a warm paper page at the deepest lightDepth', paper({ lightEnd: 1, lightDepth: 0.105 })],
  ])('reaches 4.5:1 on every layer in both modes with %s', async (_, opts) => {
    const colors = await themeColors(opts)
    for (const name of PALETTE) {
      for (const scope of new Set([name, ...PAGE_SCOPES])) {
        for (const n of LAYERS) {
          const [light, dark] = [`${scope}-light-${n}`, `${scope}-dark-${n}`]
          const onLight = contrast(colors[`${name}-700`], colors[light])
          const onDark = contrast(colors[`${name}-300`], colors[dark])
          expect(onLight, `${name} on ${light}`).toBeGreaterThanOrEqual(4.5)
          expect(onDark, `${name} on ${dark}`).toBeGreaterThanOrEqual(4.5)
        }
      }
    }
  })

  it('500, the shade of 0.4.x, falls short for the brand colour on light-0', async () => {
    const colors = await themeColors(BRAND)
    expect(contrast(colors['primary-500'], colors['primary-light-0'])).toBeLessThan(4.5)
  })
})

describe('default border colour', () => {
  async function borderColor(opts?: TOpts) {
    const css = await generateCss([], opts)
    return declarationsOf(css, ':root')['--un-default-border-color']
  }
  async function greyRgb(opts?: TOpts) {
    const colors = await themeColors(opts)
    return colorToRgbWithOpacity(colors['grey-500'])
  }

  it("is the palette's grey-500 at borderOpacity", async () => {
    expect(await borderColor()).toBe(`rgb(${await greyRgb()} / var(--un-border-opacity))`)
  })

  it('follows a tinted grey', async () => {
    const opts = { palette: { colors: { grey: '#7c3aed' } } }
    expect(await borderColor(opts)).toBe(`rgb(${await greyRgb(opts)} / var(--un-border-opacity))`)
    expect(await greyRgb(opts)).not.toBe(await greyRgb())
  })

  // With the default grey palette the line looks as it did with the fixed
  // rgb(150 150 150): a few levels darker at 25% opacity, on light and dark.
  it('stays within 5 levels of the old fixed grey on the default layers', async () => {
    const colors = await themeColors()
    const rgb = await greyRgb()
    const grey = rgb.split(' ').map(Number)
    for (const page of ['neutral-light-0', 'neutral-dark-0']) {
      const bg = color(colors[page]).rgba().slice(0, 3)
      bg.forEach((channel, i) => {
        const before = channel + (150 - channel) * 0.25
        const after = channel + (grey[i] - channel) * 0.25
        expect(Math.abs(after - before), `${page} channel ${i}`).toBeLessThanOrEqual(5)
      })
    }
  })
})

// `layerPalette.saturate` used to default to -0.2, which took all chroma out of
// the ends of the layer ramp: dark-mode layer-0 was neutral grey whatever the
// palette. The ends now keep the palette's tint.
describe('layer palette ends', () => {
  const OLD_ENDS = { layerPalette: { saturate: { dark: -0.2, light: -0.2 } } }
  const VIOLET = { colors: { neutral: '#7c3aed' } }
  // at the default `lightEnd` light-0 is white whatever the tint ('layerPalette.lightEnd' covers it)
  const ENDS = ['dark-0', 'dark-4', 'light-4']
  const colorsOf = (palette?: TVunorPaletteOptions) => themeColors({ palette })

  it('keeps a tinted palette tinted at the ends', async () => {
    const colors = await colorsOf(VIOLET)
    for (const end of ENDS) {
      // at least half as tinted as the middle step of its side
      const middle = `neutral-${end.split('-')[0]}-2`
      expect(chroma(colors[`neutral-${end}`]), end).toBeGreaterThan(chroma(colors[middle]) / 2)
    }
  })

  it('the 0.4.x setting still turns the ends grey', async () => {
    const colors = await colorsOf({ ...VIOLET, ...OLD_ENDS })
    for (const end of ENDS) {
      expect(chroma(colors[`neutral-${end}`]), end).toBeLessThan(0.001)
    }
  })

  it('leaves a grey palette as it was', async () => {
    const now = await colorsOf()
    const before = await colorsOf(OLD_ENDS)
    for (const end of [...ENDS, 'dark-1', 'dark-3', 'light-1', 'light-3']) {
      const a = color(now[`grey-${end}`]).rgba()
      const b = color(before[`grey-${end}`]).rgba()
      for (let i = 0; i < 3; i++) {
        expect(Math.abs(a[i] - b[i]), `grey-${end}`).toBeLessThanOrEqual(2)
      }
    }
  })
})

// `layerPalette.lightEnd`: the luminance of `light-0`, where the light ramp ends.
describe('layerPalette.lightEnd', () => {
  // the default light ramp (a white page), pinned value for value
  const WHITE_PAGE_RAMP: Record<string, string[]> = {
    primary: ['#ffffff', '#f7f8fa', '#f0f2f5', '#e8ecf0', '#e0e5eb'],
    secondary: ['#ffffff', '#f9f9f6', '#f3f2ee', '#ecebe4', '#e6e5dc'],
    grey: ['#ffffff', '#f8f8f8', '#f1f1f2', '#ebebeb', '#e4e4e5'],
    neutral: ['#ffffff', '#f8f9f9', '#f0f2f3', '#e9ebec', '#e2e5e7'],
    good: ['#ffffff', '#f7f8f7', '#f0f2f0', '#e9ece8', '#e2e6e1'],
    warn: ['#ffffff', '#f9f8f6', '#f4f1ef', '#eeeae6', '#e8e4de'],
    error: ['#ffffff', '#f9f8f8', '#f3f1f1', '#eeeaea', '#e8e3e4'],
  }
  const lightness = (c: string) => color(c).oklab()[0]
  const hue = (c: string) => {
    const [, a, b] = color(c).oklab()
    return (Math.atan2(b, a) * 180) / Math.PI
  }
  async function pageOf(opts: TOpts) {
    const colors = await themeColors(opts)
    return colors['neutral-light-0']
  }

  it('by default keeps a white page and the pinned light ramp', async () => {
    const colors = await themeColors()
    for (const [name, ramp] of Object.entries(WHITE_PAGE_RAMP)) {
      expect(
        LAYERS.map(n => colors[`${name}-light-${n}`]),
        name
      ).toEqual(ramp)
    }
    // `lightEnd: 1` is that same palette; left unset, it adds nothing to the
    // options the preset writes into the CSS
    expect(await themeColors(endAt(1))).toEqual(colors)
    expect(generatePalette().opts.layerPalette).not.toHaveProperty('lightEnd')
  })

  it('puts every light-0 at that luminance, the ramp keeping its depth', async () => {
    const colors = await themeColors(endAt(0.985))
    for (const name of PALETTE) {
      // the palette hits a luminance within 0.002, plus 8-bit rounding
      const [top, bottom] = [colors[`${name}-light-0`], colors[`${name}-light-4`]]
      expect(Math.abs(lightness(top) - 0.985), `${name}-light-0`).toBeLessThan(0.003)
      expect(Math.abs(lightness(bottom) - (0.985 - 0.08)), `${name}-light-4`).toBeLessThan(0.003)
    }
  })

  it('tints the page from the palette, through desaturate, saturate and vivid', async () => {
    // the documented example's ramp ends
    const colors = await themeColors(paper())
    expect([colors['neutral-light-0'], colors['neutral-light-4']]).toEqual(['#fbfaf7', '#e7decf'])
    // an off-white in the seed's hue, not a grey
    const warm = colors['neutral-light-0']
    expect(chroma(warm)).toBeGreaterThan(0.003)
    expect(Math.abs(hue(warm) - hue(PAPER_SEED))).toBeLessThan(20)
    // the layer knobs shape it as they shape the other layers
    expect(chroma(await pageOf(paper({ desaturate: 0 })))).toBeLessThan(0.0005)
    const lessTint = await pageOf(paper({ saturate: { light: -0.2 } }))
    expect(chroma(lessTint)).toBeLessThan(chroma(warm) / 2)
    const turned = await pageOf(paper({ vivid: { light: 1 } }))
    expect(Math.abs(hue(turned) - hue(warm))).toBeGreaterThan(5)
  })

  it('moves only the light ramp: the dark ramp and the 50–900 shades stay as they are', () => {
    const before = generatePalette().colors as Record<string, string>
    const after = generatePalette(endAt(0.985).palette).colors as Record<string, string>
    expect(Object.keys(after).toSorted()).toEqual(Object.keys(before).toSorted())
    const moved = Object.keys(before).filter(key => before[key] !== after[key])
    expect(moved.toSorted()).toEqual(
      PALETTE.flatMap(name => LAYERS.map(n => `${name}-light-${n}`)).toSorted()
    )
  })

  it('reaches the scope variables, layer-N and app shortcuts with no CSS override', async () => {
    const opts = paper()
    const page = colorToRgbWithOpacity(await pageOf(opts))
    expect(page).not.toBe('255 255 255')
    // the page scope on :root, and `scope-neutral` wherever it is compiled
    expect(declarationsOf(await generateCss([], opts), ':root')['--scope-light-0']).toBe(page)
    const scope = declarations(await parse('scope-neutral', opts), '.scope-neutral')
    expect(scope['--scope-light-0']).toBe(page)
    // an app shortcut that sets the scope carries the computed page on its own rule
    const custom = { 'my-page': 'scope-neutral layer-0 p-4' }
    const own = declarations(await parse('my-page', opts, custom), '.my-page')
    expect(own['--scope-light-0']).toBe(page)
    expect(own['--current-bg']).toBe('var(--scope-light-0)')
  })

  it.each([0.97, 1.01, Number.NaN])('rejects %s', end => {
    expect(() => presetVunor(endAt(end))).toThrow(/lightEnd must be from 0\.975 to 1/)
  })
})

/** Only these `layerPalette` settings. */
const depths = (layerPalette: TVunorPaletteOptions['layerPalette']): TOpts => ({
  palette: { layerPalette },
})

describe('layerPalette.lightDepth', () => {
  const DEEP_DARK = { luminance: { light: 0.36 } }

  it('changes the dark layers alone', () => {
    const before = generatePalette().colors as Record<string, string>
    const after = generatePalette({ layerPalette: { ...DEEP_DARK, lightDepth: 0.08 } })
      .colors as Record<string, string>
    const moved = Object.keys(before).filter(key => before[key] !== after[key])
    expect(moved).toContain('neutral-dark-4')
    expect(moved.filter(key => !/-dark-[1-4]$/.test(key))).toEqual([])
  })

  it('left unset, the light layers are as deep as the dark ones and the options hold nothing more', async () => {
    const light4 = async (opts?: TOpts) => {
      const colors = await themeColors(opts)
      return colors['neutral-light-4']
    }
    const deep = await light4(depths({ luminance: { light: 0.34 } }))
    expect(deep).toBe(await light4(depths({ lightDepth: 0.1 })))
    expect(deep).not.toBe(await light4())
    expect(generatePalette().opts.layerPalette).not.toHaveProperty('lightDepth')
  })

  it.each([
    [1, 0.106],
    [0.975, 0.081],
    [1, -0.01],
    [1, Number.NaN],
  ])(
    'rejects a depth that breaks accent text: lightEnd %s, lightDepth %s',
    (lightEnd, lightDepth) => {
      expect(() => presetVunor(depths({ lightEnd, lightDepth }))).toThrow(
        /lightDepth must be from 0/
      )
    }
  )
})

it('generatePalette leaves the options it is given as they are', () => {
  const given = { colors: { primary: '#471aec' } }
  generatePalette(given)
  expect(given).toEqual({ colors: { primary: '#471aec' } })
})

// `layers.reverseDark` / `reverseLight` flip `layer-N`; `surface-0..4` and
// `c8-chrome` (surface-0 with layer-1 / layer-2 hover and press) follow, so a
// chrome button in a dialog is the dialog's colour in either orientation.
describe('surfaces and c8-chrome follow the layer orientation', () => {
  const bgs = (utils: TParsedToken, pick: (selector: string) => boolean) =>
    valuesOf(utils, '--current-bg', pick)

  it.each(ORIENTATIONS)('%s: surface-N has the background of layer-N', async (_, opts) => {
    for (const n of LAYERS) {
      const surface = await parse(`surface-${n}`, opts)
      const layer = await parse(`layer-${n}`, opts)
      for (const dark of [false, true]) {
        const pick = (s: string) => isDark(s) === dark && !s.includes(':')
        expect(bgs(surface, pick), `surface-${n} dark=${dark}`).toEqual(bgs(layer, pick))
      }
    }
  })

  const STATES = {
    base: (s: string) => !s.includes(':') && !s.includes('[') && !s.includes('-selected'),
    hover: (s: string) => s.includes(':hover'),
    press: (s: string) => s.includes(':active') && !s.includes(':hover'),
    // the attributes and the stacked class (`.c8-chrome.c8\-chrome-selected`) must agree
    selected: (s: string) => s.includes('-selected'),
  }

  /** The `--current-bg` of each c8-chrome state, `light` and `dark`. */
  async function chrome(opts: TOpts) {
    const utils = await parse('c8-chrome', opts)
    const out: Record<string, string[]> = {}
    for (const [state, pick] of Object.entries(STATES)) {
      out[state] = [false, true].map(dark =>
        [...bgs(utils, s => pick(s) && isDark(s) === dark)].join(',')
      )
    }
    return out
  }

  it('default: the same steps as before (0 at rest, 1 on hover and selected, 2 on press)', async () => {
    expect(await chrome({})).toEqual({
      base: ['var(--scope-light-0)', 'var(--scope-dark-0)'],
      hover: ['var(--scope-light-1)', 'var(--scope-dark-1)'],
      press: ['var(--scope-light-2)', 'var(--scope-dark-2)'],
      selected: ['var(--scope-light-1)', 'var(--scope-dark-1)'],
    })
  })

  it('reverseDark: dark mode counts from dark-4; light mode is unchanged', async () => {
    expect(await chrome({ layers: { reverseDark: true } })).toEqual({
      base: ['var(--scope-light-0)', 'var(--scope-dark-4)'],
      hover: ['var(--scope-light-1)', 'var(--scope-dark-3)'],
      press: ['var(--scope-light-2)', 'var(--scope-dark-2)'],
      selected: ['var(--scope-light-1)', 'var(--scope-dark-3)'],
    })
  })

  it('reverseLight: light mode counts from light-4', async () => {
    expect(await chrome({ layers: { reverseLight: true } })).toEqual({
      base: ['var(--scope-light-4)', 'var(--scope-dark-0)'],
      hover: ['var(--scope-light-3)', 'var(--scope-dark-1)'],
      press: ['var(--scope-light-2)', 'var(--scope-dark-2)'],
      selected: ['var(--scope-light-3)', 'var(--scope-dark-1)'],
    })
  })
})

// Panels are layer-0, so a popup over one that painted layer-0 (as surface-0 did)
// had exactly the panel's colour, and its 10–15% black shadow vanished on dark.
/** The strongest black in a box-shadow value. */
const shadowAlpha = (shadow = '') =>
  Math.max(...[...shadow.matchAll(/rgba\(0,0,0,([\d.]+)\)/g)].map(m => Number(m[1])))

describe('popups sit one layer above the panels', () => {
  it.each(ORIENTATIONS)('%s: popups have the colours of layer-1', async (_, opts) => {
    const layer = await parse('layer-1', opts)
    for (const name of ['popup-card', 'date-picker-root']) {
      const popup = await parse(name, opts)
      for (const dark of [false, true]) {
        const pick = (s: string) => isDark(s) === dark && !s.includes(':')
        for (const prop of ['--current-bg', '--current-text', '--current-bg-hover']) {
          expect(valuesOf(popup, prop, pick), `${name} ${prop} dark=${dark}`).toEqual(
            valuesOf(layer, prop, pick)
          )
        }
      }
    }
  })

  it('shadow-popup, and popup-card with it, cast a deeper shadow in dark mode', async () => {
    for (const name of ['shadow-popup', 'popup-card']) {
      const utils = await parse(name)
      expect(selectorsSetting(utils, '--un-shadow')).toEqual([`.${name}`, `.dark $$ .${name}`])
      expect(shadowAlpha(declarations(utils, `.${name}`)['--un-shadow'])).toBeLessThan(0.2)
      expect(shadowAlpha(declarations(utils, `.dark $$ .${name}`)['--un-shadow'])).toBeGreaterThan(
        0.5
      )
    }
  })
})

/**
 * The leaf classes of a shortcut that match no rule, found the way UnoCSS
 * compiles a shortcut (expand to leaf classes, parse each), without relying on
 * its `unmatched utility` warning, which it prints once per process.
 */
async function unmatched(uno: UnoGenerator<TVunorTheme>, name: string): Promise<string[]> {
  const [applied] = await uno.matchVariants(name)
  const context = uno.makeContext(name, applied)
  const expanded = await uno.expandShortcut(applied[1], context)
  if (!expanded) {
    // a rule, such as `current-bg-layer-2`
    return (await uno.parseToken(name)) ? [] : [name]
  }
  const out: string[] = []
  for (const leaf of expanded[0]) {
    if (typeof leaf === 'string' && !(await uno.parseUtil(leaf, context, true))) {
      out.push(leaf)
    }
  }
  return out
}

// `bg-layer-2 text-layer-1 border-layer-3` is the documented mix-and-match form.
// `border-layer-N` and `outline-layer-N` compiled to nothing before 0.5.0; they
// take the same layer step as `bg-layer-N`, orientation included.
describe('per-target layer utilities', () => {
  // the [light, dark] step `X-layer-1` lands on in each orientation
  const STEP_1: Record<string, [number, number]> = {
    default: [1, 1],
    reverseDark: [1, 3],
    reverseLight: [3, 1],
  }

  it.each([
    ['bg', 'background-color'],
    ['border', 'border-color'],
    ['outline', 'outline-color'],
    ['current-bg', '--current-bg'],
  ])('%s-layer-N paints %s from the layer step in every orientation', async (target, prop) => {
    for (const [orientation, opts] of ORIENTATIONS) {
      const utils = await parse(`${target}-layer-1`, opts)
      const steps = (inDark: boolean) =>
        new Set(
          [...valuesOf(utils, prop, s => isDark(s) === inDark)].map(
            v => /--scope-((?:light|dark)-\d)/.exec(v)?.[1]
          )
        )
      const [light, dark] = STEP_1[orientation]
      expect(steps(false), `${orientation} light`).toEqual(new Set([`light-${light}`]))
      expect(steps(true), `${orientation} dark`).toEqual(new Set([`dark-${dark}`]))
    }
  })

  // One mode's layer step as a single leaf: what c8-chrome pairs with `dark:`.
  it('current-bg-layer-light-N / -dark-N set one mode in the orientation of layer-N', async () => {
    for (const [orientation, opts] of ORIENTATIONS) {
      const [light, dark] = STEP_1[orientation]
      const utils = await parse('x', opts, {
        x: 'current-bg-layer-light-1 dark:current-bg-layer-dark-1',
      })
      expect(declarations(utils, '.x')['--current-bg'], orientation).toBe(
        `var(--scope-light-${light})`
      )
      expect(declarations(utils, '.dark $$ .x')['--current-bg'], orientation).toBe(
        `var(--scope-dark-${dark})`
      )
    }
  })
})

/**
 * The value of `prop` an element ends up with: `candidates` maps every selector in
 * `css` that matches the element to its specificity. The highest wins, then the
 * later rule, then the later declaration, as in the browser.
 */
function cascadeWinner(css: string, prop: string, candidates: Record<string, number>) {
  let best: [number, string] | undefined
  const rules = css.replaceAll(/\/\*[^*]*\*\//g, '')
  for (const [, selectors, body] of rules.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
    for (const selector of selectors.split(',').map(sel => sel.trim())) {
      const weight = candidates[selector]
      if (weight === undefined) {
        continue
      }
      for (const decl of body.split(';')) {
        const colon = decl.indexOf(':')
        if (decl.slice(0, colon).trim() === prop && (!best || weight >= best[0])) {
          best = [weight, decl.slice(colon + 1).trim()]
        }
      }
    }
  }
  return best?.[1]
}

// A `dark:` override of a `current-*-layer-N` class must win whatever else the
// page compiles. The override is `.dark .x`; while `current-*-layer-N` was a rule
// its dark part was `.x:is(.dark *)`, of the same weight, so the output order
// decided, and another shortcut on the page could change it.
describe('a dark: override of current-*-layer-N', () => {
  const CARD = { '': 'current-bg-layer-1 bg-current', 'dark:': 'current-bg-scope-color-800' }

  it.each([[[]], [['a-card']]])('wins in a shortcut (other classes: %j)', async extra => {
    const custom = { 'x-card': toUnoShortcut(CARD), 'a-card': toUnoShortcut(CARD) }
    const uno = await generator(undefined, custom)
    const { css } = await uno.generate(['x-card', ...extra], { preflights: false })
    const darkAncestor = { '.x-card': 1, '.dark .x-card': 2, '.x-card:is(.dark *)': 2 }
    expect(cascadeWinner(css, '--current-bg', darkAncestor)).toBe('var(--scope-color-800)')
    expect(cascadeWinner(css, '--current-bg', { '.x-card': 1 })).toBe('var(--scope-light-1)')
  })

  it.each([[[]], [['current-bg-layer-2', 'hover:current-bg-layer-3']]])(
    'wins on an element (other classes: %j)',
    async extra => {
      const layer = toEscapedSelector('hover:current-bg-layer-2')
      const override = toEscapedSelector('dark:hover:current-bg-scope-color-700')
      const uno = await generator()
      const { css } = await uno.generate(
        ['hover:current-bg-layer-2', 'dark:hover:current-bg-scope-color-700', ...extra],
        { preflights: false }
      )
      const hoveredInDark = {
        [`${layer}:hover`]: 2,
        [`.dark ${layer}:hover`]: 3,
        [`${layer}:is(.dark *):hover`]: 3,
        [`.dark ${override}:hover`]: 3,
      }
      expect(cascadeWinner(css, '--current-bg', hoveredInDark)).toBe('var(--scope-color-700)')
    }
  )
})

// UnoCSS drops a class inside a shortcut that matches no rule, with only an
// `unmatched utility` warning in the build log, so the shortcut silently loses
// that piece of its styling.
describe('every shortcut compiles completely', () => {
  it('catches a class that matches no rule (the three that 0.4.x shipped)', async () => {
    const dead = [
      'ellipsis',
      'content-box',
      'data-[swipe=cancel]:transition-[transform_200ms_ease-out]',
    ]
    const uno = await generator(undefined, { 'x-canary': `flex ${dead.join(' ')}` })
    expect(await unmatched(uno, 'x-canary')).toEqual(dead)
  })

  it('no vunor shortcut holds a class that matches no rule', async () => {
    const uno = await generator()
    const surfaces = Object.keys((uno.config.theme as TVunorTheme).surfaces)
    const names = [
      ...Object.keys(vunorShortcuts()),
      ...LAYERS.map(n => `layer-${n}`),
      ...LAYER_TARGETS.map(target => `${target}-layer-2`),
      ...surfaces.map(s => `surface-${s}`),
      'surface',
    ]
    const found: string[] = []
    for (const name of names) {
      for (const leaf of await unmatched(uno, name)) {
        found.push(`${name}: ${leaf}`)
      }
    }
    expect(found).toEqual([])
    expect(names.length).toBeGreaterThan(130)
  })

  // UnoCSS expands a shortcut at most 5 levels deep; below that the names stay
  // unexpanded and match no rule. An app wraps vunor's shortcuts in its own, so
  // each level vunor adds is one fewer for the app.
  it('catches a shortcut nested past the depth UnoCSS expands', async () => {
    const chain = {
      'x-d0': 'x-d1',
      'x-d1': 'x-d2',
      'x-d2': 'x-d3',
      'x-d3': 'x-d4',
      'x-d4': 'x-d5',
      'x-d5': 'flex',
    }
    const uno = await generator(undefined, chain)
    expect(await unmatched(uno, 'x-d1')).toEqual([])
    expect(await unmatched(uno, 'x-d0')).toEqual(['x-d5'])
  })

  /** Each vunor shortcut wrapped in two shortcuts of the app's: `w2-x: 'w1-x'`, `w1-x: 'x'`. */
  async function wrappedTwice(custom: Record<string, unknown> = {}): Promise<string[]> {
    const names = Object.keys(vunorShortcuts())
    const wrappers: Record<string, unknown> = { ...custom }
    for (const name of names) {
      wrappers[`w1-${name}`] = name
      wrappers[`w2-${name}`] = `w1-${name}`
    }
    const uno = await generator(undefined, wrappers as Record<string, string>)
    const failing: string[] = []
    for (const name of names) {
      const leaves = await unmatched(uno, `w2-${name}`)
      if (leaves.length > 0) {
        failing.push(name)
      }
    }
    return failing
  }

  // These four already nested too deep for two wrappers in 0.4.x (a state that
  // references another shortcut costs two levels): only they may fail. c8-chrome
  // compiled fully in 0.4.x and must keep doing so.
  it('vunor shortcuts wrapped two levels deep compile as fully as in 0.4.x', async () => {
    expect(await wrappedTwice()).toEqual(['calendar-cell', 'menu-item', 'c8-flat', 'c8-outlined'])
  })

  it('catches one more nesting level: c8-chrome-hover behind another shortcut', async () => {
    const failing = await wrappedTwice({
      'c8-chrome-hover': replaceShortcut('x-layer-1-bg'),
      'x-layer-1-bg': 'current-bg-layer-1 bg-current',
    })
    expect(failing).toContain('c8-chrome')
  })
})
