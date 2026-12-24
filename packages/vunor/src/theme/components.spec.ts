import { describe, expect, it } from 'vitest'

import { painter } from './cascade.fixture'

// Faults of single components that only show in the generated CSS.

describe('component shortcuts', () => {
  it('several chosen values of a combobox keep the parts of letters below the line', async () => {
    const { style } = await painter({}, ['combobox-multi-items'])
    const items = style([{ cls: 'combobox-multi-items' }])
    expect(items['line-height']).toBe('1em')
    expect(items['text-overflow']).toBe('ellipsis')
    // `hidden` cuts "g" and "y"; `clip` in one direction leaves the other one open
    expect(items['overflow-x']).toBe('clip')
    expect(items['overflow-y']).toBe('visible')
    expect(items).not.toHaveProperty('overflow')
  })

  it('the popup of a date field lies as high as every other popup', async () => {
    const { style } = await painter({}, ['date-picker-root', 'popup-card'])
    const popup = style([{ cls: 'popup-card' }])
    expect(popup['z-index']).toBe('100')
    expect(style([{ cls: 'date-picker-root' }])['z-index']).toBe(popup['z-index'])
  })
})

describe('typography.body.size', () => {
  // `body` has the size already: a component that sets it again would shrink its text twice
  const PARTS = [
    'checkbox-root',
    'checkbox-label',
    'rb-container',
    'rb-item-label',
    'select-item',
    'i8-label',
    'i8-textarea',
  ]

  it.each(PARTS)('%s keeps the text size around it', async part => {
    const { style } = await painter({ typography: { body: { size: 0.875 } } }, [part])
    expect(style([{ cls: part }])['font-size']).toBe('1em')
  })

  it('the components take all else from the style, such as the line height', async () => {
    const { style } = await painter({ typography: { body: { size: 0.875, height: 2 } } }, PARTS)
    expect(style([{ cls: 'rb-container' }])).toMatchObject({
      'line-height': '2em',
      '--font-size': '1em',
    })
  })

  it('text-body keeps the size of the style', async () => {
    const { style } = await painter({ typography: { body: { size: 0.875 } } }, ['text-body'])
    expect(style([{ cls: 'text-body' }])['font-size']).toBe('0.875em')
  })
})

describe('outside of a layer', () => {
  it.each(['i8 i8-filled', 'i8-bare'])(
    'the border of %s is the default grey, not black',
    async cls => {
      const { style } = await painter({}, [...cls.split(' '), 'layer-0'])
      const alone = style([{ cls }])['border-color']
      expect(alone).toMatch(/^rgb\(\d+ \d+ \d+ \/ 0\.2\)$/)
      expect(alone).toBe(style([{ cls: 'layer-0' }, { cls }])['border-color'])
    }
  )
})
