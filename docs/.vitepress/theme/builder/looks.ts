import { contrast } from '../home/live/contrast'
import { hslToHex } from '../home/live/hue'
import { LOOKS } from '../home/live/theme'
import { TEXT_SIZE } from './schema'
import { clean } from './theme'

import type { Look } from '../home/live/theme'
import type { Values } from './schema'

/** A look of the home page, or what somebody made there, as settings of the theme builder. */
export function fromLook({ colors, spacing, radius, control, text }: Look): Values {
  const values: Values = {}
  for (const [scope, color] of Object.entries(colors ?? {})) {
    values[`palette.colors.${scope}.color`] = color
  }
  if (spacing !== undefined) values.spacingFactor = spacing
  if (radius !== undefined) values.baseRadius = `${radius}em`
  if (control !== undefined) values['fingertip.m'] = `${control}em`
  if (text !== undefined) values[TEXT_SIZE] = text / 16
  return clean(values)
}

export const READY: Array<[name: string, values: Values]> = LOOKS.map(([name, look]) => [
  name,
  fromLook(look),
])

/** The angle between two leaves of a plant: colours this far apart are neither close nor opposite. */
const GOLDEN_ANGLE = 137.508

/**
 * Vunor keeps the main colour exactly and moves the shades near it. As bright as shade 700
 * it moves the least, and white text on the buttons stays easy to read in every hue.
 */
function forButtons(hue: number, saturation: number): string {
  let [dark, light] = [0, 1]
  while (light - dark > 0.002) {
    const middle = (dark + light) / 2
    if (contrast('#ffffff', hslToHex(hue, saturation, middle)) > 7) dark = middle
    else light = middle
  }
  return hslToHex(hue, saturation, dark)
}

/**
 * A theme by chance, inside limits that look good: a strong main colour, a second one a golden
 * angle away, a quiet page colour near the main one. Success, warning and error keep their hue.
 */
export function randomTheme(random: () => number = Math.random): Values {
  const between = (low: number, high: number) => low + random() * (high - low)
  const pick = <T>(list: T[]) => list[Math.floor(random() * list.length)]
  // From green over blue and red to orange: a deep yellow looks like mud
  const hue = (90 + Math.floor(random() * 310)) % 360
  const turn = (degrees: number) => Math.round(hue + degrees + 360) % 360
  return clean({
    'palette.colors.primary.color': forButtons(hue, between(0.55, 0.9)),
    'palette.colors.secondary.color': hslToHex(
      turn(pick([GOLDEN_ANGLE, -GOLDEN_ANGLE])),
      between(0.6, 0.9),
      between(0.45, 0.55)
    ),
    'palette.colors.neutral.color': hslToHex(turn(between(-40, 40)), between(0.2, 0.5), 0.55),
    'spacingFactor': pick([1.4, 1.5, 1.618, 1.618, 1.75]),
    'baseRadius': pick(['0.15em', '0.35em', '0.618em', '0.618em', '0.9em', '1.5em']),
  })
}
