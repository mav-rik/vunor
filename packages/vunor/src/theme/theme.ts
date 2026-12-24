import { generatePalette } from './palitra'
import { FINGERTIP_SIZES } from './types'
import { buildFontTheme } from './typography'
import { computeRadiusScale } from './utils/radius-scale'
import { round } from './utils/round'

import type { TVunorPaletteOptions } from './palitra'
import type { TTypographyNames, TVunorUnoPresetOpts } from './types'
import type { Theme } from 'unocss/preset-mini'

export const themeFactory = (
  opts: Required<TVunorUnoPresetOpts> & { palette?: TVunorPaletteOptions }
) => {
  // `:root` sets these from `opts.fingertip` (preflights.ts)
  const fingertipSizes = Object.fromEntries(
    FINGERTIP_SIZES.map(size => [`fingertip-${size}`, `var(--v-fingertip-${size})`])
  )

  /**
   * Spacing
   */
  const spacing = {
    // canonical
    '$xxs': `${round(1 / opts.spacingFactor ** 3, 3)}em`,
    '$xs': `${round(1 / opts.spacingFactor ** 2, 3)}em`,
    '$s': `${round(1 / opts.spacingFactor, 3)}em`,
    '$m': '1em',
    '$l': `${round(opts.spacingFactor, 3)}em`,
    '$xl': `${round(opts.spacingFactor ** 2, 3)}em`,
    '$xxl': `${round(opts.spacingFactor ** 3, 3)}em`,
    'fingertip': 'var(--v-fingertip)',
    'fingertip-half': 'var(--v-fingertip-half)',
    ...fingertipSizes,
    // font-based
    '$font-tc': 'var(--font-bc)',
    '$font-bc': 'var(--font-tc)',
    '$font-size': 'var(--font-size)',
    '$font-corrected': 'var(--font-corrected)',
    // cards
    '$card-spacing': 'var(--card-spacing)',
    '$card-spacing-dense': 'var(--card-spacing-dense)',
    '$card-heading-size': 'var(--card-heading-size)',
    '$card-heading-corrected': 'var(--card-heading-corrected)',
    // radius
    'base-radius': opts.baseRadius,
  } as Record<string, string>

  const lineHeight = {
    'fingertip': 'var(--v-fingertip)',
    'fingertip-half': 'var(--v-fingertip-half)',
    ...fingertipSizes,
  }

  const borderRadius = {
    ...spacing,
    base: opts.baseRadius,
    ...computeRadiusScale(opts.baseRadius),
  }

  /**
   * Typography
   */
  const fontWeight = {
    $bold: 'var(--font-bold)',
  } as Record<string, string>

  const fontSize: Record<string, [string, Record<string, string>]> = {
    'card-header': [
      'var(--card-heading-size)',
      {
        '--font-bold': 'var(--card-heading-bold)',
        '--font-size': 'var(--card-heading-size)',
        '--font-corrected': 'var(--card-heading-corrected)',
        '--font-bc': 'var(--card-heading-bc)',
        '--font-tc': 'var(--card-heading-tc)',
        'font-weight': 'var(--card-heading-weight)',
        'line-height': 'var(--card-heading-lh)',
        'letter-spacing': 'var(--card-heading-ls)',
        'font-family': 'var(--card-heading-font, inherit)',
      },
    ],
  }
  const fontDefaults = {
    actualHeightFactor: opts.actualFontHeightFactor,
    actualHeightTopBottomRatio: opts.actualFontHeightTopBottomRatio,
  }
  for (const [name, val] of Object.entries(opts.typography)) {
    if (!val) {
      continue
    }
    const ft = buildFontTheme(val, fontDefaults)
    fontSize[name] = ft.theme
    spacing[name] = `${ft.size}em`
    if (name === 'body') {
      // For the parts of components: `body` around them has the size already, and in `em`
      // a second one would multiply. All else is as in `text-body`.
      const inner = buildFontTheme({ ...val, size: 1 }, fontDefaults)
      fontSize['body-inner'] = inner.theme
    }
  }

  const palette = generatePalette(opts.palette)

  /**
   * Putting all together
   */
  return {
    paletteOpts: palette.opts,
    theme: {
      colors: palette.colors,
      surfaces: palette.surfaces,
      // borderColor: ,
      reverseLightLayers: opts.layers.reverseLight,
      reverseDarkLayers: opts.layers.reverseDark,
      lineHeight,
      spacing,
      fontWeight,
      actualFontHeightFactor: opts.actualFontHeightFactor,
      cardSpacingFactor: opts.cardSpacingFactor,
      fontSize: fontSize as Record<string, [TTypographyNames, Record<string, string>]>,
      width: spacing,
      height: spacing,
      maxWidth: spacing,
      maxHeight: spacing,
      minWidth: spacing,
      minHeight: spacing,
      borderRadius,
      animation: opts.animation,
    },
  }
}

export type TVunorTheme = ReturnType<typeof themeFactory>['theme'] & Theme
