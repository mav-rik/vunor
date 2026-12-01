import { createGenerator } from 'unocss'
import { afterEach, describe, expect, it, vi } from 'vitest'

import {
  defineShortcuts,
  mergeVunorShortcuts,
  mergedVunorShortcuts,
  presetVunor,
  replaceShortcut,
  vunorShortcuts,
} from './theme'

import type { TVunorShortcut } from './theme'

// taken before any test can call vunorShortcuts()
const pristine = structuredClone(mergedVunorShortcuts)

// vunor's own `press` (src/theme/shortcuts/extras.ts)
const BUILT_IN_PRESS = ['-webkit-tap-highlight-color', '--press-scale']

function expectNoBuiltInPress(press: string) {
  for (const builtIn of BUILT_IN_PRESS) {
    expect(press).not.toContain(builtIn)
  }
}

/** CSS UnoCSS generates for the shortcut `name` from a shortcut map handed to it directly */
async function shortcutCss(shortcuts: TVunorShortcut, name = 'my-box') {
  const uno = await createGenerator({
    presets: [presetVunor()],
    shortcuts: [shortcuts as Record<string, string | string[]>],
  })
  const { css } = await uno.generate(name, { preflights: false })
  return css
}

describe('vunorShortcuts with replaceShortcut', () => {
  it('a marked shortcut replaces the built-in one; an unmarked one still merges', () => {
    const mine = defineShortcuts({
      'press': replaceShortcut({ 'active:': 'scale-95' }),
      'c8-filled': { '': 'rounded-full' },
    })
    const result = vunorShortcuts(mine)
    expect(result.press).toBe('active:scale-95')
    expectNoBuiltInPress(result.press)
    expect(result['c8-filled']).toBe(`${vunorShortcuts()['c8-filled']} rounded-full`)
  })

  it.each([
    [
      'marked in one list only',
      [
        defineShortcuts({ press: replaceShortcut({ 'active:': 'scale-95' }) }),
        defineShortcuts({ 'my-row': 'p-2' }),
      ],
      'active:scale-95',
    ],
    [
      'marked, then appended to',
      [
        defineShortcuts({ press: 'p-1' }),
        defineShortcuts({ press: replaceShortcut({ 'active:': 'scale-95' }) }),
        defineShortcuts({ press: 'duration-150' }),
      ],
      'active:scale-95 duration-150',
    ],
  ])('an app shortcut %s replaces the built-in one after a merge', (_case, lists, press) => {
    const result = vunorShortcuts(mergeVunorShortcuts(lists))
    expect(result.press).toBe(press)
    expectNoBuiltInPress(result.press)
  })

  it('an unmarked app shortcut merges into the built-in one of the same name', () => {
    const result = vunorShortcuts(defineShortcuts({ press: 'duration-150' }))
    expect(result.press).toBe(`${vunorShortcuts().press} duration-150`)
  })

  it('returns plain strings and leaves the built-in shortcuts unchanged', () => {
    const mine = defineShortcuts({
      'press': replaceShortcut('scale-95'),
      'my-row': ['p-2', 'm-1 c-red'],
    })
    const result = vunorShortcuts(mine)
    expect(Object.entries(result).filter(([, value]) => typeof value !== 'string')).toEqual([])
    expect(result.press).toBe('scale-95')
    expect(result['my-row']).toBe('p-2 m-1 c-red')
    expect(vunorShortcuts(mine)).toEqual(result)
    expect(mergedVunorShortcuts).toEqual(pristine)
  })

  // a merged map of strings is a valid UnoCSS shortcut map; a marked entry keeps it one
  it.each(['m-2', 'hover:(bg-red-500 c-white)'])(
    'a merged map with a marked `%s` can be handed to UnoCSS directly',
    async classes => {
      const expected = await shortcutCss({ 'my-box': classes })
      expect(expected).toContain('.my-box')
      const merged = mergeVunorShortcuts([
        { 'my-box': 'p-2' },
        { 'my-box': replaceShortcut(classes) },
      ])
      expect(await shortcutCss(merged)).toBe(expected)
    }
  )

  it('a marked entry appended to keeps a variant group whole for UnoCSS', async () => {
    const merged = mergeVunorShortcuts([
      { 'my-box': replaceShortcut('m-2') },
      { 'my-box': 'hover:(bg-red-500 c-white)' },
    ])
    const expected = await shortcutCss({ 'my-box': 'm-2 hover:(bg-red-500 c-white)' })
    expect(expected).toContain(':hover')
    expect(await shortcutCss(merged)).toBe(expected)
  })
})

/** The `::before` rule of a generated stylesheet */
const markerRule = (css: string) => css.split('\n').find(line => line.includes('::before')) ?? ''

describe('vunorShortcuts overriding one variant', () => {
  // a library shortcut with a marker variant, as a component library ships it
  const DIRTY = '[&:is([data-dirty])]:before:'
  const library = defineShortcuts({
    'my-field': {
      '': 'relative flex',
      [DIRTY]: 'content-[""] absolute left-[-0.4em] w-[0.15em] rounded-full bg-current-hl',
    },
  })

  const fieldCss = (...overrides: TVunorShortcut[]) =>
    shortcutCss(vunorShortcuts(mergeVunorShortcuts([library, ...overrides])), 'my-field')

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('draws the marker by default', async () => {
    // the baseline the overrides below change
    const marker = markerRule(await fieldCss())
    expect(marker).toContain('position:absolute')
    expect(marker).toContain('left:-0.4em')
  })

  it('an empty value drops the marker and nothing else', async () => {
    // the documented opt-out: no rail classes, no bare-prefix warning, base intact
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    const css = await fieldCss({ 'my-field': { [DIRTY]: '' } })
    expect(css).not.toContain('::before')
    expect(css).not.toContain('data-dirty')
    expect(css).toMatch(/\.my-field\{[^}]*position:relative/)
    expect(warn.mock.calls.flat().join(' ')).not.toContain('unmatched utility')
  })

  it('a marked value swaps the marker for only the new classes', async () => {
    // recolor or swap the marker: none of the library's rail classes survive
    const marked = replaceShortcut('content-[""] absolute bg-red-500')
    const marker = markerRule(await fieldCss({ 'my-field': { [DIRTY]: marked } }))
    expect(marker).toContain('position:absolute')
    expect(marker).toContain('rgb(239 68 68')
    expect(marker).not.toContain('left:')
    expect(marker).not.toContain('width:')
    expect(marker).not.toContain('border-radius:')
    expect(marker).not.toContain('--current-hl')
  })
})
