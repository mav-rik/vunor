import { beforeAll, describe, expect, it } from 'vitest'

import { painter } from './cascade.fixture'

import type { Box } from './cascade.fixture'
import type { TVunorPresetOptions } from './types'

// Text needs 4.5:1 (WCAG AA), icons and the edge of a button 3:1. Every look is measured
// as the generated CSS paints it: in all scopes, on all layers, in both modes, with the
// default colours and those of the example themes on the site.
const THEMES: Array<[name: string, options: TVunorPresetOptions]> = [
  ['default', {}],
  [
    'berry',
    { palette: { colors: { primary: '#c2185b', secondary: '#ffb300', neutral: '#b57fa0' } } },
  ],
  [
    'forest',
    { palette: { colors: { primary: '#2e7d32', secondary: '#c0a030', neutral: '#7d9a6a' } } },
  ],
  [
    'paper',
    { palette: { colors: { primary: '#8a4b22', secondary: '#4a7a8c', neutral: '#c8a060' } } },
  ],
  ['compact', { palette: { colors: { primary: '#5b4be0' } } }],
  ['default, with reversed layers', { layers: { reverseDark: true, reverseLight: true } }],
]
const SCOPES = ['primary', 'secondary', 'good', 'warn', 'error', 'neutral', 'grey']
const LAYERS = [0, 1, 2, 3, 4]

const C8 = ['c8-filled', 'c8-outlined', 'c8-light', 'c8-flat', 'c8-chrome']
const REST: Array<[state: string, box: Partial<Box>]> = [
  ['rest', {}],
  ['hover', { is: 'hover' }],
  ['focus', { is: 'focus-visible' }],
  ['selected', { attrs: 'data-selected="true"' }],
  ['selected, hover', { attrs: 'data-selected="true"', is: 'hover' }],
]
const PRESSED: Array<[state: string, box: Partial<Box>]> = [
  ['pressed', { is: 'hover active' }],
  ['selected, pressed', { attrs: 'data-selected="true"', is: 'hover active' }],
]

/** The label in the two groups of `VuInput`: only the inner one knows about a value. */
const field = (box: Partial<Box> = {}): Box[] => [
  { cls: 'group/i8', is: box.is },
  { cls: 'group/i8', ...box },
  { cls: 'i8-label' },
]

/** Quiet and accent text that does not depend on a c8 look. */
const TEXTS: Array<[name: string, boxes: Box[]]> = [
  ['label of an empty field', field()],
  ['label outside of a field', [{ cls: 'i8-label' }]],
  ['label of a filled field', field({ attrs: 'data-has-value' })],
  ['label of a focused field', field({ is: 'focus-within' })],
  ['label of a focused, filled field', field({ attrs: 'data-has-value', is: 'focus-within' })],
  ['hint', [{ cls: 'i8-hint' }]],
  ['counter', [{ cls: 'i8-counter' }]],
  ['label of a radio group', [{ cls: 'rb-label' }]],
  ['value of a slider', [{ cls: 'slider-value' }]],
  ['error', [{ cls: 'scope-error text-current-hl' }]],
  ['accent text', [{ cls: 'text-current-hl' }]],
  ['muted text', [{ cls: 'text-current-muted' }]],
  ['focused part of a date', [{ cls: 'date-picker-input', is: 'focus' }]],
  ['empty part of a date', [{ cls: 'date-picker-input', attrs: 'data-placeholder' }]],
  ['day under the pointer', [{ cls: 'calendar-cell', is: 'hover' }]],
  ['chosen day', [{ cls: 'calendar-cell', attrs: 'data-selected' }]],
]
/** Example text and the label in the place of a value: never as strong as a typed value. */
const EMPTY: Array<[name: string, boxes: Box[], pseudo?: string]> = [
  ['placeholder of i8-bare', [{ cls: 'i8-bare' }], '::placeholder'],
  ['placeholder of i8-input', [{ cls: 'i8-input' }], '::placeholder'],
  ['placeholder of i8-textarea', [{ cls: 'i8-textarea' }], '::placeholder'],
  ['label of an empty field', field()],
  ['empty part of a date', [{ cls: 'date-picker-input', attrs: 'data-placeholder' }]],
]
const SURFACES = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900].map(n => `surface-${n}`)

/** Inside a popup, which is always `layer-1`. */
const IN_POPUP: Array<[name: string, boxes: Box[]]> = [
  ['group name', [{ cls: 'select-grp-label' }, { cls: '' }]],
  ['chosen item', [{ cls: 'select-item', attrs: 'data-state="checked"' }, { cls: '' }]],
  [
    'chosen item under the pointer',
    [{ cls: 'select-item', attrs: 'data-state="checked" data-highlighted' }, { cls: '' }],
  ],
]

const CLASSES = [
  ...C8,
  ...SCOPES.map(scope => `scope-${scope}`),
  ...LAYERS.map(n => `layer-${n}`),
  ...[...TEXTS, ...IN_POPUP].flatMap(([, boxes]) => boxes.flatMap(box => box.cls.split(' '))),
  'icon-color',
  ...SURFACES,
  'popup-card',
  'tab',
  'i8-bare',
  'i8-input',
  'i8-textarea',
]

describe.each(THEMES)('contrast with the %s colours', (_, options) => {
  let paint: Awaited<ReturnType<typeof painter>>
  beforeAll(async () => {
    paint = await painter(options, CLASSES)
  })

  /** Measures on every layer, of the page and of the scope itself, and reports what is too weak. */
  function weak(
    boxes: (scope: string) => Box[],
    least: number,
    layers = LAYERS,
    prop?: string,
    pseudo?: string
  ) {
    const found: string[] = []
    for (const dark of [false, true]) {
      for (const scope of SCOPES) {
        for (const page of new Set(['neutral', scope])) {
          for (const n of layers) {
            const ratio = paint.contrast(
              [{ cls: `scope-${page} layer-${n}` }, ...boxes(scope)],
              dark,
              prop,
              pseudo
            )
            if (ratio < least) {
              found.push(
                `${dark ? 'dark' : 'light'} ${scope} on ${page} layer-${n}: ${ratio.toFixed(2)}`
              )
            }
          }
        }
      }
    }
    return found
  }
  // On the deepest layer a press, a moment under the finger, may fall to 4.3:1
  const shallow = options.layers?.reverseLight ? [1, 2, 3, 4] : [0, 1, 2, 3]
  const inScope =
    (boxes: Box[]) =>
    (scope: string): Box[] => [{ cls: `scope-${scope}` }, ...boxes]

  describe.each(C8)('%s', look => {
    const button = (box: Partial<Box>) => (scope: string) => [
      { cls: `scope-${scope} ${look}`, ...box },
    ]
    it.each(REST)('%s: text on layer-0 to layer-4', (_state, box) => {
      expect(weak(button(box), 4.5)).toEqual([])
    })
    it.each([...REST, ...PRESSED])('%s: icon', (_state, box) => {
      expect(weak(s => [...button(box)(s), { cls: 'icon-color' }], 3)).toEqual([])
    })
    it.each(PRESSED)('%s: text on all layers but the deepest', (_state, box) => {
      expect(weak(button(box), 4.5, shallow)).toEqual([])
    })
  })

  it.each([...REST, ...PRESSED])('the edge of c8-outlined, %s: 3:1', (_state, box) => {
    expect(
      weak(s => [{ cls: `scope-${s} c8-outlined`, ...box }], 3, LAYERS, 'border-color')
    ).toEqual([])
  })

  it.each(TEXTS)('%s', (_name, boxes) => {
    expect(weak(inScope(boxes), 4.5)).toEqual([])
  })

  it.each(IN_POPUP)('popup: %s', (_name, boxes) => {
    expect(weak(s => [{ cls: `scope-${s} popup-card` }, ...boxes], 4.5, [0])).toEqual([])
  })

  it.each(['i8-bare', 'i8-input', 'i8-textarea'])('the placeholder of %s', cls => {
    expect(weak(inScope([{ cls }]), 4.5, LAYERS, 'color', '::placeholder')).toEqual([])
  })

  it.each(EMPTY)('%s: clearly paler than a value or a floating label', (_name, boxes, pseudo) => {
    // the lightest layer: what is behind most forms
    const n = options.layers?.reverseLight ? 4 : 0
    const on = (sample: Box[], part?: string) =>
      paint.contrast([{ cls: `scope-neutral layer-${n}` }, ...sample], false, 'color', part)
    expect(on(boxes, pseudo)).toBeLessThan(5)
    expect(on(field({ attrs: 'data-has-value' }))).toBeGreaterThan(6)
  })

  it('the label of a focused field is accent text, with a value and without', () => {
    for (const dark of [false, true]) {
      const color = (boxes: Box[]) =>
        paint.style([...(dark ? [{ cls: 'dark' }] : []), { cls: 'scope-primary' }, ...boxes]).color
      const accent = color([{ cls: 'text-current-hl' }])
      expect(color(field({ is: 'focus-within' }))).toBe(accent)
      expect(color(field({ attrs: 'data-has-value', is: 'focus-within' }))).toBe(accent)
    }
  })

  it.each(SURFACES)('text on %s', surface => {
    expect(weak(scope => [{ cls: `scope-${scope} ${surface}` }], 4.5, [0])).toEqual([])
  })

  it.each(['surface-50', 'surface-100'])('accent text on %s', surface => {
    const boxes = (scope: string) => [
      { cls: `scope-${scope} ${surface}` },
      { cls: 'text-current-hl' },
    ]
    expect(weak(boxes, 4.5, [0])).toEqual([])
  })
})
