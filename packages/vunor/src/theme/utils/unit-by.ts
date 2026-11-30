import { round } from './round'

export function unitBy(input: string, factor: number, roundTo = 3): string {
  const v = Number.parseFloat(input)
  const units = /(px|em|rem|%)$/.exec(input)?.[1] || ''
  return `${round(v * factor, roundTo)}${units}`
}

/**
 * Half of a size: a literal length is halved here (`3em` → `1.5em`); anything
 * else (`var(--v-fingertip-s)`, `max(3em, 44px)`) by the browser, with `calc()`.
 */
export function half(size: string): string {
  return /^-?[\d.]+(?:px|em|rem|%)?$/.test(size) ? unitBy(size, 0.5) : `calc(${size} / 2)`
}
