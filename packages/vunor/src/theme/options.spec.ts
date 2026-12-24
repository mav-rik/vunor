import { describe, expect, it } from 'vitest'

import { presetVunor } from '../theme'
import { painter } from './cascade.fixture'

import type { TVunorPresetOptions } from '../theme'

// Typed as TypeScript types an imported JSON file: lists of strings, no exact lengths.
const file = {
  palette: {
    colors: { primary: '#c2185b', warn: { vivid: { dark: 0.3 } } },
    surfaces: {
      brand: [
        'scope-color-500',
        'white',
        'scope-color-700',
        'scope-color-600',
        'white',
        'scope-color-800',
      ],
    },
  },
  cardSpacingFactor: { dense: 0.4 },
}

describe('a theme from a JSON file', () => {
  it('fits the type of all options, and presetVunor takes it', async () => {
    const options: TVunorPresetOptions = file
    expect(presetVunor(file).name).toBe('vunor')
    const { style } = await painter(options, ['scope-primary', 'surface-brand', 'surface-100'])
    expect(style([{ cls: 'scope-primary surface-brand' }])['--current-text']).toBe('255 255 255')
    // the built-in ones stay
    expect(style([{ cls: 'surface-100' }])).toHaveProperty('background-color')
  })

  it('one number of cardSpacingFactor leaves the other at its default', async () => {
    const only = await painter({ cardSpacingFactor: { dense: 0.4 } }, ['card-h3'])
    const both = await painter({ cardSpacingFactor: { regular: 1, dense: 0.4 } }, ['card-h3'])
    expect(only.css).toBe(both.css)
    expect(only.css).toContain('--card-spacing')
  })

  it('a surface without its six classes stops with a clear message', () => {
    expect(() => presetVunor({ palette: { surfaces: { brand: ['white', 'black'] } } })).toThrow(
      '[vunor] palette.surfaces.brand must have six classes (got 2): ' +
        'background, text and border for light mode, then the same for dark mode'
    )
  })
})
