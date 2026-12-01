import { describe, expect, it } from 'vitest'

import { mergeVunorShortcuts, replaceShortcut, toClassString, toUnoShortcut } from './shortcut-obj'

import type { TVunorShortcut } from './define-sc'

/** A shortcut with a base, a variant and a nested variant, built fresh per call */
const base = (): TVunorShortcut => ({
  a: { '': 'base', 'hover:': 'h1 h2', 'dark:': { 'hover:': 'dh' } },
})

/** The class string of the merged `a` */
const mergedA = (shortcuts: TVunorShortcut[]) => toClassString(mergeVunorShortcuts(shortcuts).a)

describe('shortcut objects', () => {
  it('must flatten sc object', () => {
    expect(toUnoShortcut({ '': 'text-blue', 'hover:': ['text-red', 'bg-black'] })).toEqual(
      'text-blue hover:text-red hover:bg-black'
    )
  })
  it('must flatten deeply nested sc object', () => {
    const obj = {
      '': {
        '': {
          '': 'root1 root2',
        },
        'hover:': {
          '': ['h1', 'h2'],
          '[&.cl]:': 'cl1',
        },
      },
      'dark:': {
        '': {
          '': ['d-root1', 'd-root2'],
        },
        'hover:': {
          '': ['dh1', 'dh2'],
          '[&.cl]:': 'cl2',
        },
      },
    }
    expect(toUnoShortcut(obj)).toEqual(
      'root1 root2 hover:h1 hover:h2 hover:[&.cl]:cl1 dark:d-root1 dark:d-root2 dark:hover:dh1 dark:hover:dh2 dark:hover:[&.cl]:cl2'
    )
  })
  it('must flatten object respecting spaces', () => {
    const l = 1
    const d = 3
    expect(
      toUnoShortcut({
        '': `bg-scope-light-${l} text-scope-dark-2`,
        'dark:': `bg-scope-dark-${d} text-scope-light-2 shadow-black/30`,
        '[&.dark]:': `bg-scope-dark-${d} text-scope-light-2 shadow-black/30`,
      })
    ).toEqual(
      `bg-scope-light-${l} text-scope-dark-2 dark:bg-scope-dark-${d} dark:text-scope-light-2 dark:shadow-black/30 [&.dark]:bg-scope-dark-${d} [&.dark]:text-scope-light-2 [&.dark]:shadow-black/30`
    )
  })
})

describe('mergeShortcuts', () => {
  it('must merge shortcut objects', () => {
    const result = mergeVunorShortcuts([
      {
        i8: {
          '': 'color-black',
          'dark:': {
            'focus:': 'outline',
          },
        },
      },
      {
        i8: {
          'dark:': 'color-white',
        },
      },
      {
        i8: {
          'dark:': ['s2', 's3'],
        },
      },
      {
        i8: 'h-3rem',
      },
    ])
    expect(result).toEqual({
      i8: 'color-black dark:focus:outline dark:color-white dark:s2 dark:s3 h-3rem',
    })
  })
  it('must merge objects with no common props', () => {
    const result = mergeVunorShortcuts([{ prop1: 'val1' }, { prop2: 'val2' }])
    expect(result).toEqual({ prop1: 'val1', prop2: 'val2' })
  })
})

describe('an empty value', () => {
  it.each([[''], [[]]])('%j on a variant key drops the earlier classes of that variant', value => {
    // the documented way to drop one variant of a built-in shortcut
    expect(mergedA([base(), { a: { 'hover:': value } }])).toBe('base dark:hover:dh')
  })

  it('on a key drops what is nested under it too', () => {
    // a key path clears the variant and every variant inside it
    expect(mergedA([base(), { a: { 'dark:': '' } }])).toBe('base hover:h1 hover:h2')
  })

  it('matches the variant however the earlier shortcut spells it', () => {
    // a nested key and a flat `dark:hover:` class are the same variant
    const flat = { a: 'base dark:hover:dh dark:x' }
    expect(mergedA([flat, { a: { 'dark:': { 'hover:': '' } } }])).toBe('base dark:x')
    expect(mergedA([base(), { a: { 'dark:hover:': '' } }])).toBe('base hover:h1 hover:h2')
  })

  it('on the shortcut name drops the whole shortcut', () => {
    // the same rule at the top level
    expect(mergedA([base(), { a: '' }])).toBe('')
  })

  it.each<[string, TVunorShortcut[], string]>([
    [
      'clear, then add',
      [
        { a: { 'hover:': '' } },
        { a: { 'hover:': 'h3' } },
        { a: { 'hover:': { 'focus:': 'f' } } },
        { a: 'p-2' },
      ],
      'base dark:hover:dh hover:h3 hover:focus:f p-2',
    ],
    ['clear two variants', [{ a: { 'dark:': '' } }, { a: { 'hover:': '' } }], 'base'],
  ])('%s: the same result when the overrides are merged first', (_case, overrides, expected) => {
    // the variant holds only the classes appended after the clear; composing must not change that
    expect(mergedA([base(), ...overrides])).toBe(expected)
    expect(mergedA([base(), mergeVunorShortcuts(overrides)])).toBe(expected)
  })

  it('flattens to no class at all', () => {
    // a bare variant prefix is an unmatched utility UnoCSS warns about
    expect(toUnoShortcut({ '': 'a', 'hover:': '', 'focus:': [], 'x:': 'b  c\nd' })).toBe(
      'a x:b x:c x:d'
    )
  })

  it('differs from undefined, which adds nothing', () => {
    // the type allows undefined for conditional keys: it neither clears nor throws
    expect(mergedA([{ a: 'x' }, { a: { '': undefined, 'hover:': undefined } }])).toBe('x')
    expect(toUnoShortcut({ '': 'a', 'hover:': undefined })).toBe('a')
  })

  it('leaves the inputs unchanged', () => {
    // built-in maps are merged again by every vunorShortcuts() call
    const input = base()
    mergeVunorShortcuts([input, { a: { 'hover:': '' } }, { a: { 'hover:': 'x' } }])
    expect(input).toEqual(base())
  })
})

describe('replaceShortcut', () => {
  it.each([
    ['string', 'm-2 p-2', ['m-2 p-2']],
    ['array', ['m-2', 'p-2 c-red'], ['m-2 p-2 c-red']],
    ['object', { '': 'm-2', 'hover:': ['p-2', 'c-red'] }, ['m-2 hover:p-2 hover:c-red']],
  ])('a marked %s entry drops the earlier definitions of its name', (_form, value, classes) => {
    const result = mergeVunorShortcuts([
      { a: { '': 'old-1', 'dark:': 'old-2' }, b: 'keep' },
      { a: 'old-3' },
      { a: replaceShortcut(value) },
    ])
    expect(result).toEqual({ a: classes, b: 'keep' })
  })

  it('later normal entries append to a marked one', () => {
    const result = mergeVunorShortcuts([
      { a: 'old' },
      { a: replaceShortcut('m-2') },
      { a: 'p-2' },
      { a: { 'hover:': 'c-red' } },
    ])
    expect(result.a).toEqual(['m-2 p-2 hover:c-red'])
  })

  it('on a variant key replaces that variant only', () => {
    // swaps one variant of a built-in shortcut without touching the others
    expect(mergedA([base(), { a: { 'hover:': replaceShortcut('h3') } }])).toBe(
      'base dark:hover:dh hover:h3'
    )
  })

  it('on a key with an object replaces everything under the key', () => {
    // the same rule one level down: the whole dark: variant goes
    const marked = replaceShortcut({ '': 'd', 'focus:': 'f' })
    expect(mergedA([base(), { a: { 'dark:': marked } }])).toBe(
      'base hover:h1 hover:h2 dark:d dark:focus:f'
    )
  })

  it('later entries append to a marked variant, also after an earlier merge', () => {
    // same semantics as on a shortcut name; the replacement survives composing overrides first
    const overrides = [{ a: { 'hover:': replaceShortcut('h3') } }, { a: { 'hover:': 'h4' } }]
    const expected = 'base dark:hover:dh hover:h3 hover:h4'
    expect(mergedA([base(), ...overrides])).toBe(expected)
    expect(mergedA([base(), mergeVunorShortcuts(overrides)])).toBe(expected)
  })

  it('appending to a reused marked entry leaves it unchanged', () => {
    const marked = replaceShortcut('m-2')
    mergeVunorShortcuts([{ a: marked }, { a: 'p-2' }])
    const result = mergeVunorShortcuts([{ a: marked }, { a: 'c-red' }])
    expect(result.a).toEqual(['m-2 c-red'])
    expect([...marked]).toEqual(['m-2'])
  })

  it('a later marked entry replaces an earlier marked one', () => {
    const result = mergeVunorShortcuts([
      { a: replaceShortcut('m-2') },
      { a: replaceShortcut('p-2') },
    ])
    expect(result.a).toEqual(['p-2'])
  })

  it('the mark survives a merge: the result still replaces when merged again', () => {
    // marked and appended to
    const appended = mergeVunorShortcuts([{ a: replaceShortcut('m-2') }, { a: 'p-2' }])
    // marked, in one list only
    const alone = mergeVunorShortcuts([{ b: 'x' }, { a: replaceShortcut('m-2') }])
    expect(mergeVunorShortcuts([{ a: 'old' }, appended]).a).toEqual(['m-2 p-2'])
    expect(mergeVunorShortcuts([{ a: 'old' }, alone]).a).toEqual(['m-2'])
  })
})
